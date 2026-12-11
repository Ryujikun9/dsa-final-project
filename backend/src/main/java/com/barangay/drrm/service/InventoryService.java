package com.barangay.drrm.service;

import com.barangay.drrm.dsa.AuditCircularQueue;
import com.barangay.drrm.dsa.ExpirationPriorityQueue;
import com.barangay.drrm.dsa.ItemSearchTrie;
import com.barangay.drrm.dsa.RestockUrgencyHeap;
import com.barangay.drrm.dto.DashboardSummaryResponse;
import com.barangay.drrm.dto.DispatchOrderRequest;
import com.barangay.drrm.dto.ItemCreateRequest;
import com.barangay.drrm.dto.ItemUpdateRequest;
import com.barangay.drrm.dto.StockAdjustmentRequest;
import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemCategory;
import com.barangay.drrm.model.ItemStatus;
import com.barangay.drrm.model.StockTransaction;
import com.barangay.drrm.model.TransactionType;
import com.barangay.drrm.repository.BundleItemRepository;
import com.barangay.drrm.repository.BundleRepository;
import com.barangay.drrm.repository.InventoryItemRepository;
import com.barangay.drrm.repository.StockTransactionRepository;
import com.barangay.drrm.util.ExcelExportUtil;
import com.barangay.drrm.util.NameFormatter;
import jakarta.annotation.PostConstruct;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@Transactional
public class InventoryService {

    private final InventoryItemRepository itemRepository;
    private final StockTransactionRepository transactionRepository;
    private final BundleRepository bundleRepository;
    private final BundleItemRepository bundleItemRepository;

    private final ItemSearchTrie searchTrie = new ItemSearchTrie();
    private final AuditCircularQueue recentTransactionsQueue = new AuditCircularQueue(50);

    // Tells other features (Manage Sponsors) when stock is edited here, without them depending on each other.
    private final ApplicationEventPublisher events;

    public InventoryService(InventoryItemRepository itemRepository,
                            StockTransactionRepository transactionRepository,
                            BundleRepository bundleRepository,
                            BundleItemRepository bundleItemRepository,
                            ApplicationEventPublisher events) {
        this.events = events;
        this.itemRepository = itemRepository;
        this.transactionRepository = transactionRepository;
        this.bundleRepository = bundleRepository;
        this.bundleItemRepository = bundleItemRepository;
    }

    @PostConstruct
    public void init() {
        // Warm up the Trie index from the database on startup
        List<InventoryItem> allItems = itemRepository.findAll();
        for (InventoryItem item : allItems) {
            searchTrie.insert(item.getName(), item);
            searchTrie.insert(item.getSku(), item);
        }

        // Warm up the in-memory circular queue with the latest 50 transactions
        List<StockTransaction> recent = transactionRepository.findTop50ByOrderByTimestampDesc();
        for (int i = recent.size() - 1; i >= 0; i--) {
            recentTransactionsQueue.enqueue(recent.get(i));
        }
    }

    public InventoryItem createItem(ItemCreateRequest request) {
        if (request.getSku() == null || request.getSku().isBlank()) {
            throw new IllegalArgumentException("Item SKU cannot be empty");
        }
        if (itemRepository.existsBySku(request.getSku().trim())) {
            throw new IllegalArgumentException("ID already exists");
        }
        if (request.getSupplier() == null || request.getSupplier().isBlank()) {
            throw new IllegalArgumentException("Supplier is required");
        }
        if (request.getCategory() == ItemCategory.FOOD_AND_WATER && request.getExpirationDate() == null) {
            throw new IllegalArgumentException("Expiration date is required for Food & Water items");
        }

        InventoryItem item = new InventoryItem(
                request.getSku().trim(),
                NameFormatter.toUniformTitleCase(request.getName()),
                request.getCategory(),
                request.getQuantity(),
                request.getUnit(),
                request.getLowStockThreshold(),
                request.getExpirationDate(),
                request.getSupplier().trim()
        );

        applyClassification(item, request.getDisplayCategory(), request.getSubcategory(),
                request.getSubtype(), request.getBrand());

        InventoryItem saved = itemRepository.save(item);

        // Record initial stock transaction
        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                TransactionType.ADD_STOCK,
                saved.getQuantity(),
                0,
                saved.getQuantity(),
                "INVENTORY_INIT",
                "Registered new relief good into stockpile"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        // Update Trie
        searchTrie.insert(saved.getName(), saved);
        searchTrie.insert(saved.getSku(), saved);

        return saved;
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> getAllItems(ItemCategory category, ItemStatus status, String search, String sort, String dir) {
        List<InventoryItem> items;
        if (search != null && !search.isBlank()) {
            items = itemRepository.searchItems(search.trim());
        } else if (category != null && status != null) {
            items = itemRepository.findByCategory(category).stream()
                    .filter(i -> i.getStatus() == status)
                    .toList();
        } else if (category != null) {
            items = itemRepository.findByCategory(category);
        } else if (status != null) {
            items = itemRepository.findByStatus(status);
        } else {
            items = itemRepository.findAll();
        }

        if (sort != null && !sort.isBlank()) {
            Comparator<InventoryItem> comparator = switch (sort.trim().toLowerCase()) {
                case "name" -> Comparator.comparing(InventoryItem::getName, String.CASE_INSENSITIVE_ORDER);
                case "category" -> Comparator.comparing(i -> i.getCategory() != null ? i.getCategory().name() : "");
                case "quantity" -> Comparator.comparingInt(i -> i.getQuantity() != null ? i.getQuantity() : 0);
                case "status" -> Comparator.comparing(i -> i.getStatus() != null ? i.getStatus().name() : "");
                case "sku" -> Comparator.comparing(InventoryItem::getSku, String.CASE_INSENSITIVE_ORDER);
                case "expiration" -> Comparator.comparing(InventoryItem::getExpirationDate, Comparator.nullsLast(Comparator.naturalOrder()));
                default -> Comparator.comparingLong(InventoryItem::getId).reversed();
            };
            if ("desc".equalsIgnoreCase(dir)) {
                comparator = comparator.reversed();
            }
            List<InventoryItem> sorted = new ArrayList<>(items);
            sorted.sort(comparator);
            return sorted;
        }
        List<InventoryItem> newestFirst = new ArrayList<>(items);
        newestFirst.sort(Comparator.comparingLong(InventoryItem::getId).reversed());
        return newestFirst;
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> searchWithTrie(String prefix) {
        return searchTrie.searchPrefix(prefix);
    }

    public void refreshSearchTrie(InventoryItem item) {
        if (item == null || item.getId() == null) {
            return;
        }
        searchTrie.removeById(item.getId());
        searchTrie.insert(item.getName(), item);
        searchTrie.insert(item.getSku(), item);
    }

    @Transactional(readOnly = true)
    public InventoryItem getItemById(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found with ID: " + id));
    }

    public InventoryItem updateItem(Long id, ItemUpdateRequest request) {
        InventoryItem item = getItemById(id);

        if (request.getName() != null && !request.getName().isBlank()) {
            item.setName(NameFormatter.toUniformTitleCase(request.getName()));
        }
        if (request.getCategory() != null) {
            item.setCategory(request.getCategory());
        }
        if (request.getUnit() != null) {
            item.setUnit(request.getUnit());
        }
        ItemCategory effectiveCategory = request.getCategory() != null ? request.getCategory() : item.getCategory();
        if (request.getSupplier() == null || request.getSupplier().isBlank()) {
            throw new IllegalArgumentException("Supplier is required");
        }
        if (effectiveCategory == ItemCategory.FOOD_AND_WATER && request.getExpirationDate() == null) {
            throw new IllegalArgumentException("Expiration date is required for Food & Water items");
        }
        if (request.getLowStockThreshold() != null) {
            if (request.getLowStockThreshold() < 0) {
                throw new IllegalArgumentException("Low stock threshold cannot be negative");
            }
            item.setLowStockThreshold(request.getLowStockThreshold());
        }
        item.setExpirationDate(request.getExpirationDate());
        item.setSupplier(request.getSupplier().trim());
        applyClassification(item, request.getDisplayCategory(), request.getSubcategory(),
                request.getSubtype(), request.getBrand());

        item.recalculateStatus();
        InventoryItem saved = itemRepository.save(item);

        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                TransactionType.UPDATE_DETAILS,
                0,
                saved.getQuantity(),
                saved.getQuantity(),
                "INVENTORY_ADMIN",
                "Updated item details / specifications"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        searchTrie.removeById(saved.getId());
        searchTrie.insert(saved.getName(), saved);
        searchTrie.insert(saved.getSku(), saved);

        return saved;
    }

    public InventoryItem adjustStock(Long id, StockAdjustmentRequest request) {
        InventoryItem item = getItemById(id);
        int adjustment = request.getAdjustmentQuantity() != null ? request.getAdjustmentQuantity() : 0;
        int prevQty = item.getQuantity();
        int newQty = prevQty + adjustment;

        if (newQty < 0) {
            throw new IllegalArgumentException("Stock cannot be negative. Current stock: " + prevQty + ", adjustment: " + adjustment);
        }

        item.setQuantity(newQty);
        InventoryItem saved = itemRepository.save(item);

        TransactionType type = request.getTransactionType() != null ? request.getTransactionType() :
                (adjustment >= 0 ? TransactionType.ADD_STOCK : TransactionType.MANUAL_ADJUSTMENT);

        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                type,
                adjustment,
                prevQty,
                newQty,
                request.getSourceSubsystem(),
                request.getRemarks()
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);
        searchTrie.removeById(saved.getId());
        searchTrie.insert(saved.getName(), saved);
        searchTrie.insert(saved.getSku(), saved);

        // Manage Sponsors follows this change (sponsor quantities go up or down with it).
        events.publishEvent(new InventoryStockEvents.Adjusted(saved.getId(), adjustment));
        return saved;
    }

    public void deleteItem(Long id) {
        InventoryItem item = getItemById(id);
        int prevQty = item.getQuantity();

        StockTransaction tx = new StockTransaction(
                item.getId(),
                item.getSku(),
                item.getName(),
                null,
                null,
                TransactionType.REMOVE_STOCK,
                -prevQty,
                prevQty,
                0,
                "INVENTORY_ADMIN",
                "Removed item from inventory registry"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        searchTrie.removeById(id);
        bundleItemRepository.deleteByItemId(id);
        itemRepository.delete(item);
        events.publishEvent(new InventoryStockEvents.Deleted(id));
    }

    /**
     * DSA Integration: Uses Min-Heap (ExpirationPriorityQueue) to retrieve
     * items closest to expiring (FEFO) within a designated cutoff window.
     */
    @Transactional(readOnly = true)
    public List<InventoryItem> getExpiringSoonUsingHeap(int days) {
        LocalDate cutoff = LocalDate.now().plusDays(days);
        List<InventoryItem> items = itemRepository.findExpiringSoon(cutoff);

        ExpirationPriorityQueue heap = new ExpirationPriorityQueue(items);
        return heap.toSortedList();
    }

    /**
     * Inter-subsystem integration: handles relief dispatch orders from the Relief Distribution team.
     */
    public InventoryItem dispatchReliefGoods(DispatchOrderRequest request) {
        InventoryItem item;
        if (request.getItemId() != null) {
            item = getItemById(request.getItemId());
        } else if (request.getSku() != null) {
            item = itemRepository.findBySku(request.getSku())
                    .orElseThrow(() -> new IllegalArgumentException("Item with SKU " + request.getSku() + " not found"));
        } else {
            throw new IllegalArgumentException("Either itemId or sku must be provided");
        }

        int qtyToDispatch = (request.getQuantity() != null) ? request.getQuantity() : 0;
        if (qtyToDispatch <= 0) {
            throw new IllegalArgumentException("Dispatch quantity must be greater than zero");
        }
        if (item.getQuantity() < qtyToDispatch) {
            throw new IllegalStateException("Insufficient stock for dispatch. Available: " + item.getQuantity() + ", requested: " + qtyToDispatch);
        }

        int prev = item.getQuantity();
        int updated = prev - qtyToDispatch;
        item.setQuantity(updated);
        InventoryItem saved = itemRepository.save(item);

        String remarks = "Dispatched to " + (request.getDestinationCenter() != null ? request.getDestinationCenter() : "Relief Operation");
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            remarks += " - " + request.getRemarks();
        }

        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                TransactionType.RELIEF_DISPATCH,
                -qtyToDispatch,
                prev,
                updated,
                "RELIEF_GOODS_DISTRIBUTION",
                remarks
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);
        searchTrie.removeById(saved.getId());
        searchTrie.insert(saved.getName(), saved);
        searchTrie.insert(saved.getSku(), saved);

        return saved;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        DashboardSummaryResponse res = new DashboardSummaryResponse();
        res.setTotalItems(itemRepository.count());
        res.setTotalStockQuantity(itemRepository.sumTotalStockQuantity());
        res.setAvailableCount(itemRepository.countByStatus(ItemStatus.AVAILABLE));
        res.setLowStockCount(itemRepository.countByStatus(ItemStatus.LOW_STOCK));
        res.setRestockNeededCount(itemRepository.countByStatus(ItemStatus.RESTOCK_NEEDED));
        res.setOutOfStockCount(itemRepository.countByStatus(ItemStatus.OUT_OF_STOCK));
        res.setExpiredCount(itemRepository.countByStatus(ItemStatus.EXPIRED));

        LocalDate cutoff30Days = LocalDate.now().plusDays(30);
        res.setExpiringSoonCount(itemRepository.findExpiringSoon(cutoff30Days).size());
        res.setDeployedCount(itemRepository.countByStatus(ItemStatus.DEPLOYED));

        long readyBundles = 0;
        for (Bundle bundle : bundleRepository.findAll()) {
            readyBundles += bundle.getAssembledCount();
        }
        res.setReadyBundlesCount(readyBundles);

        return res;
    }

    @Transactional(readOnly = true)
    public List<RestockUrgencyHeap.RestockAlert> getRestockQueue() {
        return RestockUrgencyHeap.getRestockQueue(itemRepository.findAll());
    }

    public void enqueueTransaction(StockTransaction tx) {
        if (tx != null) {
            recentTransactionsQueue.enqueue(tx);
        }
    }

    @Transactional(readOnly = true)
    public List<StockTransaction> getRecentTransactions() {
        return recentTransactionsQueue.getRecentTransactions();
    }

    @Transactional(readOnly = true)
    public List<StockTransaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByTimestampDesc();
    }

    @Transactional(readOnly = true)
    public byte[] exportToExcel() {
        List<InventoryItem> items = itemRepository.findAll();
        items.sort(Comparator.comparingLong(InventoryItem::getId).reversed());
        return ExcelExportUtil.exportInventoryToXlsx(items);
    }

    @Transactional(readOnly = true)
    public String exportToCsv() {
        List<InventoryItem> items = itemRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,SKU,Name,Category,Quantity,Unit,Status,Threshold,ExpirationDate,Supplier\n");

        for (InventoryItem item : items) {
            sb.append(item.getId()).append(",")
              .append(escapeCsv(item.getSku())).append(",")
              .append(escapeCsv(item.getName())).append(",")
              .append(item.getCategory() != null ? item.getCategory().name() : "").append(",")
              .append(item.getQuantity()).append(",")
              .append(escapeCsv(item.getUnit())).append(",")
              .append(item.getStatus() != null ? item.getStatus().name() : "").append(",")
              .append(item.getLowStockThreshold()).append(",")
              .append(item.getExpirationDate() != null ? item.getExpirationDate().toString() : "").append(",")
              .append(escapeCsv(item.getSupplier())).append("\n");
        }

        return sb.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    /** Stores the admin form's Category, Subcategory, Subtype and Brand; blank values are saved as null. */
    private static void applyClassification(InventoryItem item, String displayCategory, String subcategory,
                                            String subtype, String brand) {
        item.setDisplayCategory(blankToNull(displayCategory));
        item.setSubcategory(blankToNull(subcategory));
        item.setSubtype(blankToNull(subtype));
        item.setBrand(blankToNull(brand));
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
