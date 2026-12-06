package com.barangay.drrm.weather;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

/** Uses Open-Meteo's free forecast endpoint; no API key is required. */
@Service
public class WeatherService {

    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private static final String FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

    private final RestClient restClient = RestClient.create();
    private final AtomicReference<WeatherReport> latestReport = new AtomicReference<>();

    @Value("${drrm.weather.latitude:13.1391}")
    private double latitude;

    @Value("${drrm.weather.longitude:123.7438}")
    private double longitude;

    @EventListener(ApplicationReadyEvent.class)
    public void loadOnStartup() {
        refreshWeather();
    }

    public WeatherReport getLatestReport() {
        return latestReport.get();
    }

    public synchronized boolean refreshWeather() {
        try {
            URI requestUri = UriComponentsBuilder.fromUriString(FORECAST_URL)
                    .queryParam("latitude", latitude)
                    .queryParam("longitude", longitude)
                    .queryParam("current", String.join(",", List.of(
                            "temperature_2m", "relative_humidity_2m", "apparent_temperature",
                            "precipitation", "weather_code", "wind_speed_10m")))
                    .queryParam("daily", String.join(",", List.of(
                            "weather_code", "temperature_2m_max", "temperature_2m_min",
                            "precipitation_probability_max")))
                    .queryParam("temperature_unit", "celsius")
                    .queryParam("wind_speed_unit", "kmh")
                    .queryParam("precipitation_unit", "mm")
                    .queryParam("timezone", "auto")
                    .queryParam("forecast_days", 7)
                    .build()
                    .encode()
                    .toUri();

            JsonNode response = restClient.get().uri(requestUri).retrieve().body(JsonNode.class);
            if (response == null) {
                throw new IllegalStateException("Open-Meteo returned an empty response.");
            }
            WeatherReport report = mapResponse(response);
            latestReport.set(report);
            log.info("Weather report refreshed successfully for {} using Open-Meteo.", report.location());
            return true;
        } catch (Exception exception) {
            log.warn("Open-Meteo refresh failed ({}); retaining the most recent successful snapshot.",
                    exception.getClass().getSimpleName());
            return false;
        }
    }

    /** Refresh every three hours while the backend process is running. */
    @Scheduled(fixedRate = 10_800_000L, initialDelay = 10_800_000L)
    public void refreshWeatherPeriodically() {
        refreshWeather();
    }

    private WeatherReport mapResponse(JsonNode response) {
        JsonNode current = response.path("current");
        JsonNode daily = response.path("daily");
        JsonNode dates = daily.path("time");
        if (!current.hasNonNull("time") || !dates.isArray() || dates.isEmpty()) {
            throw new IllegalStateException("Open-Meteo returned an incomplete forecast.");
        }

        int offset = response.path("utc_offset_seconds").asInt(0);
        long observedAt = LocalDateTime.parse(current.path("time").asText())
                .toEpochSecond(ZoneOffset.UTC) - offset;
        LocalDate localToday = localDate(observedAt, offset);
        List<WeatherReport.Daily> days = new ArrayList<>();
        int count = Math.min(7, dates.size());
        for (int i = 0; i < count; i++) {
            LocalDate date = LocalDate.parse(dates.get(i).asText());
            long dateEpoch = date.atStartOfDay().toEpochSecond(ZoneOffset.UTC) - offset;
            days.add(new WeatherReport.Daily(
                    dateEpoch,
                    daily.path("temperature_2m_max").path(i).asDouble(),
                    daily.path("temperature_2m_min").path(i).asDouble(),
                    daily.path("precipitation_probability_max").path(i).asInt(0),
                    null,
                    description(daily.path("weather_code").path(i).asInt()),
                    weatherId(daily.path("weather_code").path(i).asInt())));
        }

        WeatherReport.Daily today = days.stream()
                .filter(day -> localDate(day.dateEpoch(), offset).equals(localToday))
                .findFirst()
                .orElse(days.get(0));
        int currentCode = current.path("weather_code").asInt();
        WeatherReport.Current conditions = new WeatherReport.Current(
                observedAt,
                current.path("temperature_2m").asDouble(),
                current.path("apparent_temperature").asDouble(),
                current.path("wind_speed_10m").asDouble(),
                current.path("relative_humidity_2m").asInt(),
                current.path("precipitation").asDouble(),
                description(currentCode),
                weatherId(currentCode));

        return new WeatherReport("Legazpi City", offset, Instant.now().getEpochSecond(), conditions, today, days);
    }

    private LocalDate localDate(long epoch, int offsetSeconds) {
        return Instant.ofEpochSecond(epoch + offsetSeconds).atZone(ZoneOffset.UTC).toLocalDate();
    }

    private int weatherId(int code) {
        if (code == 0) return 800;
        if (code <= 3) return code == 3 ? 804 : 802;
        if (code == 45 || code == 48) return 741;
        if (code >= 51 && code <= 57) return 300;
        if (code >= 61 && code <= 67) return 500;
        if (code >= 71 && code <= 77) return 600;
        if (code >= 80 && code <= 82) return 520;
        if (code == 85 || code == 86) return 600;
        if (code >= 95) return 200;
        return 800;
    }

    private String description(int code) {
        if (code == 0) return "Clear sky";
        if (code == 1) return "Mainly clear";
        if (code == 2) return "Partly cloudy";
        if (code == 3) return "Overcast";
        if (code == 45 || code == 48) return "Fog";
        if (code >= 51 && code <= 57) return "Drizzle";
        if (code >= 61 && code <= 67) return "Rain";
        if (code >= 71 && code <= 77) return "Snowfall";
        if (code >= 80 && code <= 82) return "Rain showers";
        if (code == 85 || code == 86) return "Snow showers";
        if (code == 95) return "Thunderstorm";
        if (code == 96 || code == 99) return "Thunderstorm with hail";
        return "Weather unavailable";
    }
}
