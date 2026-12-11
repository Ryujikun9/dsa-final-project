package com.barangay.drrm.service;

import com.barangay.drrm.dsa.BundleBottleneckCalculator;
import com.barangay.drrm.dto.BundleCreateRequest;
import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.model.BundleItem;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.StockTransaction;
import com.barangay.drrm.model.TransactionType;
import com.barangay.drrm.repository.BundleItemRepository;
import com.barangay.drrm.repository.BundleRepository;
import com.barangay.drrm.repository.InventoryItemRepository;
import com.barangay.drrm.repository.StockTransactionRepository;
import com.barangay.drrm.util.NameFormatter;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class BundleService {

    private final BundleRepository bundleRepository;
    private final BundleItemRepository bundleItemRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final StockTransactionRepository transactionRepository;
    private final InventoryService inventoryService;

    public BundleService(BundleRepository bundleRepository,
                         BundleItemRepository bundleItemRepository,
                         InventoryItemRepository inventoryItemRepository,
                         StockTransactionRepository transactionRepository,
                         InventoryService inventoryService) {
        this.bundleRepository = bundleRepository;
        this.bundleItemRepository = bundleItemRepository;
        this.inventoryItemRepository = inventoryItemRepository;
        this.transactionRepository = transactionRepository;
        this.inventoryService = inventoryService;
    }

    public Bundle createBundle(BundleCreateRequest request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Bundle name cannot be empty");
        }
        String normalizedName = NameFormatter.toUniformTitleCase(request.getName());
        if (bundleRepository.existsByNameIgnoreCase(normalizedName)) {
            throw new IllegalArgumentException("Bundle name already exists");
        }
        if (request.getBundleCode() == null || request.getBundleCode().isBlank()) {
            throw new IllegalArgumentException("Bundle code cannot be empty");
        }
        if (bundleRepository.existsByBundleCode(request.getBundleCode().trim())) {
            throw new IllegalArgumentException("ID already exists");
        }
        int quantity = request.getQuantity() == null ? 0 : request.getQuantity();
        if (quantity < 0) {
            throw new IllegalArgumentException("Bundle quantity cannot be negative");
        }
        if (quantity > 0 && (request.getItems() == null || request.getItems().isEmpty())) {
            throw new IllegalArgumentException("Add at least one item before assembling bundles");
        }

        Bundle bundle = new Bundle(request.getBundleCode().trim(), normalizedName, request.getDescription());
        Bundle saved = bundleRepository.save(bundle);

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            for (BundleCreateRequest.BundleItemRequest itemReq : request.getItems()) {
                if (itemReq.getQuantityRequired() == null || itemReq.getQuantityRequired() <= 0) {
                    throw new IllegalArgumentException("Item quantity per bundle must be greater than zero");
                }
                InventoryItem item = inventoryItemRepository.findById(itemReq.getItemId())
                        .orElseThrow(() -> new IllegalArgumentException("Component item not found with ID: " + itemReq.getItemId()));
                int requiredForAll = itemReq.getQuantityRequired() * Math.max(1, quantity);
                if (item.getQuantity() < requiredForAll) {
                    throw new IllegalStateException("Insufficient stock for item '" + item.getName() +
                            "'. Required: " + requiredForAll + ", Available: " + item.getQuantity());
                }

                BundleItem bundleItem = new BundleItem(saved, item, itemReq.getQuantityRequired());
                saved.addItem(bundleItem);
            }
            saved = bundleRepository.save(saved);
        }

        // Assemble the requested number of kits right away. If stock is short this throws
        // IllegalStateException and the whole creation is rolled back.
        if (quantity > 0) {
            assembleKits(saved.getId(), quantity);
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllBundlesWithCalculations() {
        List<Bundle> bundles = bundleRepository.findAll();
        List<Map<String, Object>> results = new ArrayList<>();

        for (Bundle bundle : bundles) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", bundle.getId());
            map.put("bundleCode", bundle.getBundleCode());
            map.put("name", bundle.getName());
            map.put("description", bundle.getDescription());
            map.put("createdAt", bundle.getCreatedAt());
            map.put("assembledCount", bundle.getAssembledCount());

            // Run DSA Bottleneck Algorithm
            BundleBottleneckCalculator.BottleneckResult calculation =
                    BundleBottleneckCalculator.calculate(bundle.getItems());

            map.put("maxProducibleKits", calculation.getMaxProducibleKits());
            map.put("bottleneckItemId", calculation.getBottleneckItemId());
            map.put("bottleneckItemName", calculation.getBottleneckItemName());
            map.put("bottleneckAvailable", calculation.getAvailableQuantity());
            map.put("bottleneckRequiredPerKit", calculation.getRequiredPerKit());
            map.put("recipeItems", bundle.getItems());

            results.add(map);
        }

        return results;
    }

    /**
     * Grants 1 assembled relief bundle to 1 family when a relief request is claimed.
     * Decrements {@code assembledCount} by 1 on the first available assembled bundle and logs a RELIEF_DISPATCH transaction.
     */
    public Bundle grantOneReliefBundle(String referenceNumber, String representativeName) {
        Bundle available = bundleRepository.findAll().stream()
                .filter(b -> b.getAssembledCount() > 0)
                .min(Comparator.comparing(Bundle::getId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "No assembled relief bundles are available in inventory. Assemble at least 1 bundle before granting relief goods."
                ));

        int prevAssembled = available.getAssembledCount();
        int nextAssembled = prevAssembled - 1;
        available.setAssembledCount(nextAssembled);
        Bundle savedBundle = bundleRepository.save(available);

        String refLabel = referenceNumber != null && !referenceNumber.isBlank() ? referenceNumber : "N/A";
        String repLabel = representativeName != null && !representativeName.isBlank() ? representativeName : "Household";
        StockTransaction tx = new StockTransaction(
                null,
                available.getBundleCode(),
                available.getName(),
                available.getId(),
                available.getName(),
                TransactionType.RELIEF_DISPATCH,
                -1,
                prevAssembled,
                nextAssembled,
                "RELIEF_QUEUE",
                "Granted 1 relief bundle to family " + refLabel + " (" + repLabel + ")"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        inventoryService.enqueueTransaction(savedTx);

        return savedBundle;
    }

    public Map<String, Object> assembleKits(Long bundleId, int kitsToAssemble) {
        if (kitsToAssemble <= 0) {
            throw new IllegalArgumentException("Kits to assemble must be greater than zero");
        }

        Bundle bundle = bundleRepository.findById(bundleId)
                .orElseThrow(() -> new IllegalArgumentException("Bundle not found with ID: " + bundleId));

        // Validate stock availability
        for (BundleItem bi : bundle.getItems()) {
            InventoryItem item = bi.getItem();
            int requiredTotal = bi.getQuantityRequired() * kitsToAssemble;
            if (item.getQuantity() < requiredTotal) {
                throw new IllegalStateException("Insufficient stock for item '" + item.getName() +
                        "'. Required: " + requiredTotal + ", Available: " + item.getQuantity());
            }
        }

        // Deduct component stock atomically and log transactions
        for (BundleItem bi : bundle.getItems()) {
            InventoryItem item = bi.getItem();
            int deduction = bi.getQuantityRequired() * kitsToAssemble;
            int prev = item.getQuantity();
            int updated = prev - deduction;

            item.setQuantity(updated);
            inventoryItemRepository.save(item);
            inventoryService.refreshSearchTrie(item);

            StockTransaction tx = new StockTransaction(
                    item.getId(),
                    item.getSku(),
                    item.getName(),
                    bundle.getId(),
                    bundle.getName(),
                    TransactionType.KIT_ASSEMBLY,
                    -deduction,
                    prev,
                    updated,
                    "KIT_ASSEMBLY",
                    "Deducted components to assemble " + kitsToAssemble + " package(s) of " + bundle.getName()
            );
            StockTransaction savedTx = transactionRepository.save(tx);
            inventoryService.enqueueTransaction(savedTx);
        }

        bundle.setAssembledCount(bundle.getAssembledCount() + kitsToAssemble);
        bundleRepository.save(bundle);

        Map<String, Object> response = new HashMap<>();
        response.put("bundleId", bundle.getId());
        response.put("assembledCount", bundle.getAssembledCount());
        response.put("bundleName", bundle.getName());
        response.put("kitsAssembled", kitsToAssemble);
        response.put("status", "SUCCESS");

        return response;
    }

    public Bundle updateBundle(Long id, BundleCreateRequest request) {
        Bundle bundle = bundleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bundle not found with ID: " + id));

        if (request.getName() != null && !request.getName().isBlank()) {
            String normalizedName = NameFormatter.toUniformTitleCase(request.getName());
            if (bundleRepository.existsByNameIgnoreCaseAndIdNot(normalizedName, id)) {
                throw new IllegalArgumentException("Bundle name already exists");
            }
            bundle.setName(normalizedName);
        }
        if (request.getDescription() != null) {
            bundle.setDescription(request.getDescription());
        }
        if (request.getItems() != null) {
            int assembled = bundle.getAssembledCount();
            Map<Long, Integer> oldQuantities = new HashMap<>();
            for (BundleItem existing : bundle.getItems()) {
                if (existing.getItem() != null && existing.getItem().getId() != null) {
                    oldQuantities.merge(existing.getItem().getId(), existing.getQuantityRequired(), Integer::sum);
                }
            }

            Map<Long, Integer> newQuantities = new HashMap<>();
            Map<Long, InventoryItem> resolvedItems = new HashMap<>();
            for (BundleCreateRequest.BundleItemRequest itemReq : request.getItems()) {
                if (itemReq.getQuantityRequired() == null || itemReq.getQuantityRequired() <= 0) {
                    throw new IllegalArgumentException("Item quantity per bundle must be greater than zero");
                }
                InventoryItem item = inventoryItemRepository.findById(itemReq.getItemId())
                        .orElseThrow(() -> new IllegalArgumentException("Component item not found with ID: " + itemReq.getItemId()));
                int oldPerBundle = oldQuantities.getOrDefault(item.getId(), 0);
                if (assembled == 0 && itemReq.getQuantityRequired() > oldPerBundle && item.getQuantity() < itemReq.getQuantityRequired()) {
                    throw new IllegalStateException("Insufficient stock for item '" + item.getName() +
                            "'. Required: " + itemReq.getQuantityRequired() + ", Available: " + item.getQuantity());
                }
                newQuantities.put(item.getId(), itemReq.getQuantityRequired());
                resolvedItems.put(item.getId(), item);
            }

            if (assembled > 0) {
                List<Long> allItemIds = new ArrayList<>(oldQuantities.keySet());
                for (Long itemId : newQuantities.keySet()) {
                    if (!oldQuantities.containsKey(itemId)) {
                        allItemIds.add(itemId);
                    }
                }

                for (Long itemId : allItemIds) {
                    int oldPerBundle = oldQuantities.getOrDefault(itemId, 0);
                    int newPerBundle = newQuantities.getOrDefault(itemId, 0);
                    int deltaPerBundle = newPerBundle - oldPerBundle;
                    if (deltaPerBundle == 0) {
                        continue;
                    }

                    InventoryItem item = resolvedItems.get(itemId);
                    if (item == null) {
                        item = inventoryItemRepository.findById(itemId)
                                .orElseThrow(() -> new IllegalArgumentException("Component item not found with ID: " + itemId));
                    }

                    int stockDelta = -deltaPerBundle * assembled;
                    int prev = item.getQuantity();
                    if (stockDelta < 0 && prev < -stockDelta) {
                        throw new IllegalStateException("Insufficient stock for item '" + item.getName() +
                                "'. Required: " + (-stockDelta) + ", Available: " + prev);
                    }

                    int updated = prev + stockDelta;
                    item.setQuantity(updated);
                    item.recalculateStatus();
                    inventoryItemRepository.save(item);
                    inventoryService.refreshSearchTrie(item);

                    TransactionType txType = stockDelta < 0 ? TransactionType.KIT_ASSEMBLY : TransactionType.ADD_STOCK;
                    String remarks;
                    if (newPerBundle == 0) {
                        remarks = "Returned " + stockDelta + " unit(s) after removing item from bundle: " + bundle.getName();
                    } else if (stockDelta > 0) {
                        remarks = "Returned " + stockDelta + " unused unit(s) after reducing per-bundle quantity in " + bundle.getName();
                    } else {
                        remarks = "Deducted " + (-stockDelta) + " unit(s) after updating per-bundle quantity in " + bundle.getName();
                    }

                    StockTransaction tx = new StockTransaction(
                            item.getId(),
                            item.getSku(),
                            item.getName(),
                            bundle.getId(),
                            bundle.getName(),
                            txType,
                            stockDelta,
                            prev,
                            updated,
                            "BUNDLE_UPDATE",
                            remarks
                    );
                    StockTransaction savedTx = transactionRepository.save(tx);
                    inventoryService.enqueueTransaction(savedTx);
                }
            }

            bundle.getItems().clear();
            for (BundleCreateRequest.BundleItemRequest itemReq : request.getItems()) {
                InventoryItem item = resolvedItems.get(itemReq.getItemId());
                bundle.addItem(new BundleItem(bundle, item, itemReq.getQuantityRequired()));
            }
        }
        return bundleRepository.save(bundle);
    }

    public void deleteBundle(Long id) {
        Bundle bundle = bundleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bundle not found with ID: " + id));

        int assembledCount = bundle.getAssembledCount();
        if (assembledCount > 0) {
            for (BundleItem bi : bundle.getItems()) {
                InventoryItem item = bi.getItem();
                int restored = bi.getQuantityRequired() * assembledCount;
                int prev = item.getQuantity();
                int updated = prev + restored;

                item.setQuantity(updated);
                item.recalculateStatus();
                inventoryItemRepository.save(item);
                inventoryService.refreshSearchTrie(item);

                StockTransaction tx = new StockTransaction(
                        item.getId(),
                        item.getSku(),
                        item.getName(),
                        bundle.getId(),
                        bundle.getName(),
                        TransactionType.ADD_STOCK,
                        restored,
                        prev,
                        updated,
                        "BUNDLE_DELETE",
                        "Restored components from deleted ready bundle: " + bundle.getName() + " (" + assembledCount + " bundle(s))"
                );
                StockTransaction savedTx = transactionRepository.save(tx);
                inventoryService.enqueueTransaction(savedTx);
            }
        }

        bundleRepository.delete(bundle);
    }
}
