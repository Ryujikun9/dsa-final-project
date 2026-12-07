package com.barangay.drrm.service;

import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.repository.FirstAidProcedureRepo;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class FirstAidProcedureServiceTest {

    private FirstAidProcedureRepo repository;
    private FirstAidProcedureService service;

    @BeforeEach
    void setUp() {
        // A fake repository: no database needed
        repository = mock(FirstAidProcedureRepo.class);
        service = new FirstAidProcedureService(repository);
    }

    // Builds a sample topic for the tests
    private FirstAidProcedure procedure(String title, boolean active) {
        FirstAidProcedure topic = new FirstAidProcedure(
                title,
                List.of("Step: sample step"),
                List.of("Do: sample do"),
                List.of("Don't: sample don't"),
                1);
        topic.setIsActive(active);
        return topic;
    }

    @Test
    void getAllProcedures_returnsTheTopicsFromTheRepositoryInOrder() {
        List<FirstAidProcedure> topics = List.of(
                procedure("Wounded and Bleeding", true),
                procedure("Thermal Burns", true));
        when(repository.findByIsActiveTrueOrderByDisplayOrderAsc())
                .thenReturn(topics);

        assertThat(service.getAllProcedures())
                .containsExactlyElementsOf(topics);
    }

    @Test
    void getProcedureById_returnsTheTopicWhenItIsActive() {
        FirstAidProcedure topic = procedure("Choking", true);
        when(repository.findById(5L)).thenReturn(Optional.of(topic));

        assertThat(service.getProcedureById(5L)).contains(topic);
    }

    @Test
    void getProcedureById_returnsNothingWhenTheTopicIsHidden() {
        FirstAidProcedure hidden = procedure("Hidden topic", false);
        when(repository.findById(7L)).thenReturn(Optional.of(hidden));

        assertThat(service.getProcedureById(7L)).isEmpty();
    }

    @Test
    void getProcedureById_returnsNothingWhenTheIdDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThat(service.getProcedureById(99L)).isEmpty();
    }
}