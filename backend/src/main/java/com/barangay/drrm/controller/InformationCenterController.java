package com.barangay.drrm.controller;

import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.service.InformationCenterService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preparedness")
public class InformationCenterController {

    private final InformationCenterService service;

    public InformationCenterController(
            InformationCenterService service) {
        this.service = service;
    }

    // GET all active preparedness guides
    @GetMapping("/guides")
    public List<InformationCenter> getAllGuides() {
        return service.getAllGuides();
    }

    // Search and filter preparedness guides
    @GetMapping("/guides/search")
    public List<InformationCenter> searchGuides(
            @RequestParam(required = false) String disasterType,
            @RequestParam(required = false) String phase,
            @RequestParam(required = false) String keyword) {

        return service.searchGuides(
                disasterType,
                phase,
                keyword
        );
    }
}