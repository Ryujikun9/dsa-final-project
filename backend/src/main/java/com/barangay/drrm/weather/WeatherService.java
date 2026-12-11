package com.barangay.drrm.weather;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicReference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

/**
 * Retrieves live conditions and a five-day forecast from OpenWeather, plus each day's maximum UV index
 * from Open-Meteo (OpenWeather's free forecast has no UV data).
 */
@Service
public class WeatherService {

    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private static final String CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
    private static final String FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
    private static final long MANUAL_REFRESH_COOLDOWN_SECONDS = 300L;
    private final RestClient restClient = RestClient.create();
    private final AtomicReference<WeatherReport> latestReport = new AtomicReference<>();
    private long lastManualRefreshAttemptEpoch;

    @Value("${drrm.weather.api-key:}")
    private String apiKey;

    @Value("${drrm.weather.latitude:13.2934}")
    private double latitude;

    @Value("${drrm.weather.longitude:123.7919}")
    private double longitude;

    @Value("${drrm.weather.display-name:Bacacay, Albay}")
    private String displayName;

    /** Open-Meteo daily UV maximum; free, no API key. */
    @Value("${drrm.weather.uv-url:https://api.open-meteo.com/v1/forecast?latitude=13.2934&longitude=123.7919&daily=uv_index_max&timezone=Asia%2FSingapore}")
    private String uvUrl;

    @EventListener(ApplicationReadyEvent.class)
    public void loadOnStartup() {
        refreshWeather();
    }

    public WeatherReport getLatestReport() {
        return latestReport.get();
    }

    public synchronized boolean refreshWeather() {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("OpenWeather is not configured. Set OPENWEATHER_API_KEY in backend/.env.");
            return false;
        }

        try {
            JsonNode current = get(buildRequest(CURRENT_URL));
            JsonNode forecast = get(buildRequest(FORECAST_URL));
            WeatherReport report = withUvIndex(mapResponse(current, forecast));
            latestReport.set(report);
            log.info("Weather report refreshed successfully for {} using OpenWeather.", report.location());
            return true;
        } catch (Exception exception) {
            log.warn("OpenWeather refresh failed ({}); retaining the most recent successful snapshot.",
                    exception.getClass().getSimpleName());
            return false;
        }
    }

    /** Fetch a fresh report for the UI while limiting public refresh requests to once per five minutes. */
    public synchronized ManualRefreshResult refreshWeatherOnDemand() {
        long now = Instant.now().getEpochSecond();
        long retryAfter = MANUAL_REFRESH_COOLDOWN_SECONDS - (now - lastManualRefreshAttemptEpoch);
        if (lastManualRefreshAttemptEpoch > 0 && retryAfter > 0) {
            return new ManualRefreshResult(false, retryAfter);
        }

        lastManualRefreshAttemptEpoch = now;
        return new ManualRefreshResult(refreshWeather(), 0);
    }

    public record ManualRefreshResult(boolean refreshed, long retryAfterSeconds) {}

    /** Retry missing data every five minutes; otherwise refresh after three hours. */
    @Scheduled(fixedDelay = 300_000L, initialDelay = 300_000L)
    public void refreshWeatherPeriodically() {
        WeatherReport report = latestReport.get();
        long lastSuccess = report == null ? 0 : report.fetchedAtEpoch();
        long now = Instant.now().getEpochSecond();
        if (lastSuccess == 0 || now - lastSuccess >= 10_800L) {
            refreshWeather();
        }
    }

    private URI buildRequest(String endpoint) {
        return UriComponentsBuilder.fromUriString(endpoint)
                .queryParam("lat", latitude)
                .queryParam("lon", longitude)
                .queryParam("appid", apiKey)
                .queryParam("units", "metric")
                .build()
                .encode()
                .toUri();
    }

    private JsonNode get(URI requestUri) {
        JsonNode response = restClient.get().uri(requestUri).retrieve().body(JsonNode.class);
        if (response == null) {
            throw new IllegalStateException("OpenWeather returned an empty response.");
        }
        return response;
    }

    private WeatherReport mapResponse(JsonNode currentResponse, JsonNode forecastResponse) {
        JsonNode current = currentResponse.path("main");
        JsonNode forecastEntries = forecastResponse.path("list");
        if (!currentResponse.path("dt").canConvertToLong()
                || !forecastEntries.isArray() || forecastEntries.isEmpty()) {
            throw new IllegalStateException("OpenWeather returned an incomplete forecast.");
        }

        long observedAt = currentResponse.path("dt").asLong();
        int offset = forecastResponse.path("city").path("timezone").asInt(0);
        LocalDate localToday = localDate(observedAt, offset);
        double currentTemperature = number(current, "temp", 0);
        JsonNode currentWeather = currentResponse.path("weather").path(0);
        TreeMap<LocalDate, List<JsonNode>> entriesByDate = new TreeMap<>();
        for (JsonNode entry : forecastEntries) {
            if (!entry.path("dt").canConvertToLong()) continue;
            LocalDate date = localDate(entry.path("dt").asLong(), offset);
            entriesByDate.computeIfAbsent(date, ignored -> new ArrayList<>()).add(entry);
        }

        List<WeatherReport.Daily> days = new ArrayList<>();
        for (Map.Entry<LocalDate, List<JsonNode>> day : entriesByDate.entrySet()) {
            WeatherReport.Daily mappedDay = mapDay(day.getKey(), day.getValue(), offset);
            if (day.getKey().equals(localToday)) {
                mappedDay = new WeatherReport.Daily(
                        mappedDay.dateEpoch(),
                        Math.max(mappedDay.highC(), currentTemperature),
                        Math.min(mappedDay.lowC(), currentTemperature),
                        mappedDay.rainChancePercent(),
                        mappedDay.uvIndex(),
                        currentWeather.path("description").asText(mappedDay.description()),
                        currentWeather.path("id").asInt(mappedDay.weatherId()));
            }
            days.add(mappedDay);
            if (days.size() == 5) break;
        }
        if (days.size() < 5) {
            throw new IllegalStateException("OpenWeather returned fewer than five forecast days.");
        }

        WeatherReport.Daily today = days.stream()
                .filter(day -> localDate(day.dateEpoch(), offset).equals(localToday))
                .findFirst()
                .orElse(days.get(0));
        WeatherReport.Current conditions = new WeatherReport.Current(
                observedAt,
                currentTemperature,
                number(current, "feels_like", currentTemperature),
                number(currentResponse.path("wind"), "speed", 0) * 3.6,
                current.path("humidity").asInt(0),
                number(currentResponse.path("rain"), "1h", number(currentResponse.path("rain"), "3h", 0)),
                currentWeather.path("description").asText("Weather unavailable"),
                currentWeather.path("id").asInt(804));

        return new WeatherReport(
                displayName,
                offset,
                Instant.now().getEpochSecond(),
                conditions,
                today,
                days);
    }

    /** Fills each day's UV index from Open-Meteo. If that call fails, the report keeps its null UV values. */
    private WeatherReport withUvIndex(WeatherReport report) {
        Map<LocalDate, Double> uvByDate = fetchUvByDate();
        if (uvByDate.isEmpty()) {
            return report;
        }
        int offset = report.timezoneOffsetSeconds();
        List<WeatherReport.Daily> forecast = report.forecast().stream()
                .map(day -> withUv(day, uvByDate.get(localDate(day.dateEpoch(), offset))))
                .toList();
        WeatherReport.Daily today = withUv(report.today(), uvByDate.get(localDate(report.today().dateEpoch(), offset)));
        return new WeatherReport(report.location(), offset, report.fetchedAtEpoch(), report.current(), today, forecast);
    }

    private static WeatherReport.Daily withUv(WeatherReport.Daily day, Double uvIndex) {
        if (uvIndex == null) {
            return day;
        }
        return new WeatherReport.Daily(day.dateEpoch(), day.highC(), day.lowC(), day.rainChancePercent(),
                uvIndex, day.description(), day.weatherId());
    }

    /** Open-Meteo's daily.time ("2026-12-09") paired with daily.uv_index_max. Empty when the call fails. */
    private Map<LocalDate, Double> fetchUvByDate() {
        Map<LocalDate, Double> uvByDate = new HashMap<>();
        try {
            JsonNode daily = get(URI.create(uvUrl)).path("daily");
            JsonNode dates = daily.path("time");
            JsonNode values = daily.path("uv_index_max");
            for (int i = 0; i < dates.size() && i < values.size(); i++) {
                if (values.get(i).isNumber()) {
                    uvByDate.put(LocalDate.parse(dates.get(i).asText()), values.get(i).asDouble());
                }
            }
        } catch (Exception exception) {
            log.warn("Open-Meteo UV index refresh failed ({}); UV stays unavailable.",
                    exception.getClass().getSimpleName());
        }
        return uvByDate;
    }

    private WeatherReport.Daily mapDay(LocalDate date, List<JsonNode> entries, int offset) {
        double high = entries.stream().mapToDouble(entry -> number(entry.path("main"), "temp", 0)).max().orElse(0);
        double low = entries.stream().mapToDouble(entry -> number(entry.path("main"), "temp", 0)).min().orElse(0);
        JsonNode peakRainPeriod = entries.stream()
                .max((left, right) -> Double.compare(number(left, "pop", 0), number(right, "pop", 0)))
                .orElse(entries.get(0));
        JsonNode weather = peakRainPeriod.path("weather").path(0);
        long dateEpoch = date.atStartOfDay().toEpochSecond(ZoneOffset.UTC) - offset;
        return new WeatherReport.Daily(
                dateEpoch,
                high,
                low,
                (int) Math.round(number(peakRainPeriod, "pop", 0) * 100),
                null,
                weather.path("description").asText("Weather unavailable"),
                weather.path("id").asInt(804));
    }

    private int conditionFrequency(List<JsonNode> entries, int weatherId) {
        return (int) entries.stream()
                .filter(entry -> weatherId(entry) == weatherId)
                .count();
    }

    private int weatherId(JsonNode entry) {
        return entry.path("weather").path(0).path("id").asInt(804);
    }

    private int distanceFromNoon(JsonNode entry, int offset) {
        if (!entry.path("dt").canConvertToLong()) return 24;
        int localHour = Instant.ofEpochSecond(entry.path("dt").asLong() + offset)
                .atZone(ZoneOffset.UTC)
                .getHour();
        return Math.abs(localHour - 12);
    }

    private LocalDate localDate(long epoch, int offsetSeconds) {
        return Instant.ofEpochSecond(epoch + offsetSeconds).atZone(ZoneOffset.UTC).toLocalDate();
    }

    private double number(JsonNode object, String field, double fallback) {
        JsonNode value = object.path(field);
        return value.isNumber() ? value.asDouble() : fallback;
    }
}
