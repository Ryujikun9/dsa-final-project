
package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReliefRequestService {

    private final ReliefRequestRepository reliefRequestRepository;

    public ReliefRequestService(
            ReliefRequestRepository reliefRequestRepository) {
        this.reliefRequestRepository = reliefRequestRepository;
    }

    public List<ReliefRequest> getAllRequests() {
        return reliefRequestRepository.findAll();
    }

    public ReliefRequest getRequestById(Long id) {
        return reliefRequestRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Relief request not found"));
    }

    public ReliefRequest saveRequest(ReliefRequest request) {
        return reliefRequestRepository.save(request);
    }
}
