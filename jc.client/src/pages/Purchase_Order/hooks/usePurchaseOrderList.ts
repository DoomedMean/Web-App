import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { PurchaseOrder, PurchaseOrderRequest } from "../../../types/purchase";
import type { Supplier, PurchaseOrderType } from "../../../types/master";
import { purchaseOrderAPI } from "../../../services/purchase/api";
import { supplierAPI, purchaseOrderTypeAPI } from "../../../services/master/api";

interface FilterState {
  selectedPoType: PurchaseOrderType | null;
  selectedSupplier: Supplier | null;
  orderDateFrom: Date | null;
  orderDateTo: Date | null;
  searchTerm: string;
  pageSize: number;
}

export function usePurchaseOrderList() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));
  const [pageSize] = useState(
    Number(searchParams.get("pageSize") || 10)
  );
  const [appliedPageSize, setAppliedPageSize] = useState(pageSize);
  const [totalCount, setTotalCount] = useState(0);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filter options
  const [poTypes, setPoTypes] = useState<PurchaseOrderType[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Filter state
  const [filterState, setFilterState] = useState<FilterState>({
    selectedPoType: null,
    selectedSupplier: null,
    orderDateFrom: searchParams.get("orderDateFrom")
      ? new Date(searchParams.get("orderDateFrom")!)
      : null,
    orderDateTo: searchParams.get("orderDateTo")
      ? new Date(searchParams.get("orderDateTo")!)
      : null,
    searchTerm: searchParams.get("search") || "",
    pageSize,
  });

  // Load filter options
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [poTypeData, supplierData] = await Promise.all([
          purchaseOrderTypeAPI.getAll(),
          supplierAPI.getAll(),
        ]);

        setPoTypes(poTypeData);
        setSuppliers(supplierData);
      } catch (err) {
        console.error("Error loading filters:", err);
      }
    };

    loadFilters();
  }, []);

  // Load purchase orders
  const loadPurchaseOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params: PurchaseOrderRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search") || undefined,
        poTypeID: searchParams.get("poTypeID")
          ? Number(searchParams.get("poTypeID"))
          : null,
        supplierID: searchParams.get("supplierID")
          ? Number(searchParams.get("supplierID"))
          : null,
        orderDateFrom: searchParams.get("orderDateFrom")
          ? new Date(searchParams.get("orderDateFrom")!)
          : null,
        orderDateTo: searchParams.get("orderDateTo")
          ? new Date(searchParams.get("orderDateTo")!)
          : null,
        status: null,
      };

      const data = await purchaseOrderAPI.getPage(params);
      setPurchaseOrders(data?.items ?? []);
      setTotalCount(data?.totalCount || 0);
    } catch (err: any) {
      setError(`ErrorID: ${err.response?.data?.traceId ?? ""}`);
      console.error("Error loading purchase orders:", err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  // Load on mount and when search params change
  useEffect(() => {
    loadPurchaseOrders();
  }, [loadPurchaseOrders]);

  // Search handler
  const handleSearch = () => {
    const params: Record<string, string> = {
      page: "1",
      pageSize: filterState.pageSize.toString(),
    };

    if (filterState.searchTerm) params.search = filterState.searchTerm;
    if (filterState.selectedPoType)
      params.poTypeID = filterState.selectedPoType.purchaseOrderTypeID.toString();
    if (filterState.selectedSupplier)
      params.supplierID = filterState.selectedSupplier.supplierID.toString();
    if (filterState.orderDateFrom)
      params.orderDateFrom = filterState.orderDateFrom.toISOString();
    if (filterState.orderDateTo)
      params.orderDateTo = filterState.orderDateTo.toISOString();

    setAppliedPageSize(filterState.pageSize);
    setPage(1);
    setSearchParams(params);
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilterState({
      selectedPoType: null,
      selectedSupplier: null,
      orderDateFrom: null,
      orderDateTo: null,
      searchTerm: "",
      pageSize,
    });
    setSearchParams({});
  };

  // Update filter state
  const updateFilter = (updates: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...updates }));
  };

  // Pagination handler
  const handlePageChange = (newPage: number) => {
    setSearchParams({
      ...Object.fromEntries(searchParams.entries()),
      page: newPage.toString(),
      pageSize: appliedPageSize.toString(),
    });
    setPage(newPage);
  };

  return {
    // Data
    purchaseOrders,
    totalCount,
    loading,
    error,
    
    // Pagination
    page,
    pageSize: appliedPageSize,
    
    // Filters
    filterState,
    poTypes,
    suppliers,
    
    // Actions
    setError,
    updateFilter,
    handleSearch,
    handleClearFilters,
    handlePageChange,
    loadPurchaseOrders,
  };
}
