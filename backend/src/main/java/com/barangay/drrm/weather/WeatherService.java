package com.barangay.drrm.weather;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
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

/** Retrieves live conditions and a five-day forecast from OpenWeather. */
@Service
public class WeatherService {

    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private static final String CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
    private static final String FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
    private static final String UV_URL = "https://api.open-meteo.com/v1/forecast";

    private final RestClient restClient = RestClient.create();
    private final AtomicReference<WeatherReport> latestReport = new AtomicReference<>();

    @Value("${drrm.weather.api-key:}")
    private String apiKey;

    @Value("${drrm.weather.latitude:13.1391}")
    private double latitude;

    @Value("${drrm.weather.longitude:123.7438}")
    private double longitude;

    @Value("${drrm.weather.display-name:Legazpi City, Albay}")
    private String displayName;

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
            JsonNode uvForecast = null;
            try {
                uvForecast = get(buildUvRequest());
            } catch (Exception exception) {
                log.warn("Open-Meteo UV refresh failed ({}); keeping the weather report without UV data.",
                        exception.getClass().getSimpleName());
            }
            WeatherReport report = mapResponse(current, forecast, uvForecast);
            latestReport.set(report);
            log.info("Weather report refreshed successfully for {} using OpenWeather.", report.location());
            return true;
        } catch (Exception exception) {
            log.warn("OpenWeather refresh failed ({}); retaining the most recent successful snapshot.",
                    exception.getClass().getSimpleName());
            return false;
        }
    }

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

    private URI buildUvRequest() {
        return UriComponentsBuilder.fromUriString(UV_URL)
                .queryParam("latitude", latitude)
                .queryParam("longitude", longitude)
                .queryParam("daily", "uv_index_max")
                .queryParam("timezone", "auto")
                .queryParam("forecast_days", 5)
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

    private WeatherReport mapResponse(JsonNode currentResponse, JsonNode forecastResponse, JsonNode uvResponse) {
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
        TreeMap<LocalDate, List<JsonNode>> entriesByDate = new TreeMap<>();
        for (JsonNode entry : forecastEntries) {
            if (!entry.path("dt").canConvertToLong()) continue;
            LocalDate date = localDate(entry.path("dt").asLong(), offset);
            entriesByDate.computeIfAbsent(date, ignored -> new ArrayList<>()).add(entry);
        }

        List<WeatherReport.Daily> days = new ArrayList<>();
        for (Map.Entry<LocalDate, List<JsonNode>> day : entriesByDate.entrySet()) {
            WeatherReport.Daily mappedDay = mapDay(day.getKey(), day.getValue(), offset, uvResponse);
            if (day.getKey().equals(localToday)) {
                mappedDay = new WeatherReport.Daily(
                        mappedDay.dateEpoch(),
                        Math.max(mappedDay.highC(), currentTemperature),
                        Math.min(mappedDay.lowC(), currentTemperature),
                        mappedDay.rainChancePercent(),
                        mappedDay.uvIndex(),
                        mappedDay.description(),
                        mappedDay.weatherId());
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
        JsonNode currentWeather = currentResponse.path("weather").path(0);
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

    private WeatherReport.Daily mapDay(LocalDate date, List<JsonNode> entries, int offset, JsonNode uvResponse) {
        double high = entries.stream().mapToDouble(entry -> number(entry.path("main"), "temp", 0)).max().orElse(0);
        double low = entries.stream().mapToDouble(entry -> number(entry.path("main"), "temp", 0)).min().orElse(0);
        JsonNode peakRainPeriod = entries.stream()
                .max((left, right) -> Double.compare(number(left, "pop", 0), number(right, "pop", 0)))
                .orElse(entries.get(0));
        JsonNode representativePeriod = entries.stream()
                .max(Comparator
                        .comparingInt((JsonNode candidate) -> conditionFrequency(entries, conditionCategory(candidate)))
                        .thenComparingInt(candidate -> -distanceFromNoon(candidate, offset)))
                .orElse(entries.get(0));
        JsonNode weather = representativePeriod.path("weather").path(0);
        long dateEpoch = date.atStartOfDay().toEpochSecond(ZoneOffset.UTC) - offset;
        return new WeatherReport.Daily(
                dateEpoch,
                high,
                low,
                (int) Math.round(number(peakRainPeriod, "pop", 0) * 100),
                uvIndexForDate(uvResponse, date),
                weather.path("description").asText("Weather unavailable"),
                weather.path("id").asInt(804));
    }

    private Double uvIndexForDate(JsonNode uvResponse, LocalDate date) {
        JsonNode dates = uvResponse == null ? null : uvResponse.path("daily").path("time");
        JsonNode uvValues = uvResponse == null ? null : uvResponse.path("daily").path("uv_index_max");
        if (dates == null || uvValues == null || !dates.isArray() || !uvValues.isArray()) return null;
        for (int index = 0; index < dates.size() && index < uvValues.size(); index++) {
            if (date.toString().equals(dates.path(index).asText()) && uvValues.path(index).isNumber()) {
                return uvValues.path(index).asDouble();
            }
        }
        return null;
    }

    private int conditionFrequency(List<JsonNode> entries, int category) {
        return (int) entries.stream()
                .filter(entry -> conditionCategory(entry) == category)
                .count();
    }

    private int conditionCategory(JsonNode entry) {
        int weatherId = entry.path("weather").path(0).path("id").asInt(804);
        int group = weatherId / 100;
        if (group >= 2 && group <= 7) return group * 100;
        if (weatherId == 801 || weatherId == 802) return 801;
        if (weatherId == 803 || weatherId == 804) return 803;
        return weatherId;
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
