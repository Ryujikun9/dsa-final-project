package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.DisasterRecord;
import com.barangay.drrm.hazardmap.model.HazardMapZone;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ImpactLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.repository.DisasterRecordRepository;
import com.barangay.drrm.hazardmap.repository.HazardMapZoneRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Locale;

/**
 * DEVELOPMENT ONLY. Inserts a few clearly-labelled SAMPLE zones and records so the frontend has
 * something to draw before the real barangay boundaries are digitised. Off by default; enable with
 * {@code drrm.hazardmap.seed-sample-data=true}. Does nothing if any zone already exists.
 *
 * <p>The coordinates are placeholders near Legazpi City, NOT the real barangay.
 */
@Component
@ConditionalOnProperty(prefix = "drrm.hazardmap", name = "seed-sample-data", havingValue = "true")
public class HazardMapSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(HazardMapSeeder.class);
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final HazardMapZoneRepository hazardMapZoneRepository;
    private final DisasterRecordRepository disasterRecordRepository;

    public HazardMapSeeder(HazardMapZoneRepository hazardMapZoneRepository,
                           DisasterRecordRepository disasterRecordRepository) {
        this.hazardMapZoneRepository = hazardMapZoneRepository;
        this.disasterRecordRepository = disasterRecordRepository;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (hazardMapZoneRepository.count() > 0) {
            log.info("Hazard map sample data skipped: zones already exist");
            return;
        }

        HazardMapZone flood = zone("SAMPLE Flood-prone Area", ZoneType.DANGER, HazardType.FLOOD, RiskLevel.HIGH,
                "SAMPLE DATA. Replace with the real surveyed boundary.",
                rect(123.7400, 13.1360, 123.7450, 13.1400));
        HazardMapZone landslide = zone("SAMPLE Landslide-prone Slope", ZoneType.DANGER, HazardType.LANDSLIDE, RiskLevel.MODERATE,
                "SAMPLE DATA. Replace with the real surveyed boundary.",
                rect(123.7400, 13.1415, 123.7450, 13.1450));
        zone("SAMPLE Safe Zone", ZoneType.SAFE, null, null,
                "SAMPLE DATA. Replace with the real surveyed boundary.",
                rect(123.7465, 13.1360, 123.7520, 13.1420));

        record("SAMPLE Typhoon (earlier event)", HazardType.TYPHOON, LocalDate.of(2022, 11, 3), flood,
                "SAMPLE DATA. Flooding in low-lying streets.", 40, 160, ImpactLevel.MODERATE);
        record("SAMPLE Typhoon (recent event)", HazardType.TYPHOON, LocalDate.of(2024, 10, 24), flood,
                "SAMPLE DATA. Repeat flooding; some families evacuated.", 55, 210, ImpactLevel.HIGH);
        record("SAMPLE Typhoon (recent event)", HazardType.TYPHOON, LocalDate.of(2024, 10, 24), landslide,
                "SAMPLE DATA. Minor slope failure near the road.", 6, 24, ImpactLevel.LOW);

        log.info("Hazard map SAMPLE data inserted (3 zones, 3 records)");
    }

    private HazardMapZone zone(String name, ZoneType type, HazardType hazard, RiskLevel risk,
                               String description, String geometryJson) throws JsonProcessingException {
        HazardMapZone z = new HazardMapZone();
        z.setName(name);
        z.setZoneType(type);
        z.setHazardType(hazard);
        z.setRiskLevel(risk);
        z.setDescription(description);
        z.setGeometryGeoJson(GeoJsonSupport.normalizeToString(MAPPER.readTree(geometryJson)));
        z.setActive(true);
        return hazardMapZoneRepository.save(z);
    }

    private void record(String calamityName, HazardType type, LocalDate date, HazardMapZone zone,
                        String impact, int families, int individuals, ImpactLevel level) {
        DisasterRecord r = new DisasterRecord();
        r.setCalamityName(calamityName);
        r.setCalamityType(type);
        r.setOccurredOn(date);
        r.setZone(zone);
        r.setAffectedAreaName(zone.getName());
        r.setImpactDescription(impact);
        r.setFamiliesAffected(families);
        r.setIndividualsAffected(individuals);
        r.setImpactLevel(level);
        r.setEndedOn(date.plusDays(2));
        r.setCasualtiesDead(0);
        r.setCasualtiesInjured(3);
        r.setCasualtiesMissing(0);
        r.setDisplacedFamilies(families / 2);
        r.setDisplacedIndividuals(individuals / 2);
        disasterRecordRepository.save(r);
    }

    private static String rect(double minLng, double minLat, double maxLng, double maxLat) {
        return String.format(Locale.ROOT,
                "{\"type\":\"Polygon\",\"coordinates\":[[[%s,%s],[%s,%s],[%s,%s],[%s,%s],[%s,%s]]]}",
                minLng, minLat, maxLng, minLat, maxLng, maxLat, minLng, maxLat, minLng, minLat);
    }
}
