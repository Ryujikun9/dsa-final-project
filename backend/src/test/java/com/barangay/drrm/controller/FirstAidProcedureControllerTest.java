package com.barangay.drrm.controller;

import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.service.FirstAidProcedureService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class FirstAidProcedureControllerTest {

    private FirstAidProcedureService service;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        // A fake service and a mini web layer: no database, no full app
        service = mock(FirstAidProcedureService.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new FirstAidProcedureController(service))
                .build();
    }

    // Builds a sample topic for the tests
    private FirstAidProcedure topic(Long id, String title) {
        FirstAidProcedure topic = new FirstAidProcedure(
                title,
                List.of("Step: sample step"),
                List.of("Do: sample do"),
                List.of("Don't: sample don't"),
                1);
        topic.setId(id);
        return topic;
    }

    @Test
    void getAllProcedures_returnsTheTopicsAsJson() throws Exception {
        when(service.getAllProcedures()).thenReturn(List.of(
                topic(1L, "Wounded and Bleeding"),
                topic(2L, "Thermal Burns")));

        mockMvc.perform(get("/api/first-aid"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].title").value("Wounded and Bleeding"))
                .andExpect(jsonPath("$[1].title").value("Thermal Burns"));
    }

    @Test
    void getProcedure_returnsOneTopicWithItsSections() throws Exception {
        when(service.getProcedureById(5L))
                .thenReturn(Optional.of(topic(5L, "Choking")));

        mockMvc.perform(get("/api/first-aid/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Choking"))
                .andExpect(jsonPath("$.steps[0]").value("Step: sample step"))
                .andExpect(jsonPath("$.dos[0]").value("Do: sample do"))
                .andExpect(jsonPath("$.donts[0]").value("Don't: sample don't"));
    }

    @Test
    void getProcedure_answers404WhenTheTopicDoesNotExist() throws Exception {
        when(service.getProcedureById(99L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/first-aid/99"))
                .andExpect(status().isNotFound());
    }
}