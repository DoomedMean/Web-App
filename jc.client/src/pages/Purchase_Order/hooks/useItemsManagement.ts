import { useState, useEffect, useMemo } from "react";
import type { Product, ProductUoM } from "../../../types/master";
import type { PurchaseOrder, PurchaseOrderDetail } from "../../../types/purchase";

export interface PurchaseOrderItemForm {
  productID: number;
  uomID: number;
  qtyOrdered: string;
  pricePerUom: string;
}

interface UseItemsManagementProps {
  mode: "create" | "edit" | "view";
  purchaseOrder?: PurchaseOrder;
  products: Product[];
}

export function useItemsManagement({
  mode,
  purchaseOrder,
  products,
}: UseItemsManagementProps) {
  const [items, setItems] = useState<PurchaseOrderItemForm[]>([]);

  // Load items from purchase order when editing or viewing
  useEffect(() => {
    if (
      (mode === "edit" || mode === "view") &&
      purchaseOrder &&
      products.length > 0
    ) {
      const mappedItems: PurchaseOrderItemForm[] =
        purchaseOrder.details?.map((d: PurchaseOrderDetail) => ({
          productID: d.productID,
          uomID: d.uomOrderID,
          qtyOrdered: d.qtyOrdered?.toString() || "0",
          pricePerUom: d.pricePerUom?.toString() || "0",
        })) || [];

      setItems(mappedItems);
    }
  }, [mode, purchaseOrder, products, setItems]);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        productID: 0,
        uomID: 0,
        qtyOrdered: "1",
        pricePerUom: "0",
      },
    ]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateItem = (index: number, updates: Partial<PurchaseOrderItemForm>) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...updates } : item))
    );
  };

  // Product map for quick lookup
  const productMap = useMemo(() => {
    return new Map(products.map((p) => [p.productID, p]));
  }, [products]);

  // Product name map for Excel import
  const productNameMap = useMemo(() => {
    return new Map(products.map((p) => [p.productName.toLowerCase(), p]));
  }, [products]);

  // UoM map for quick lookup
  const uomMap = useMemo(() => {
    const map = new Map<number, Map<number, ProductUoM>>();
    products.forEach((p) => {
      map.set(p.productID, new Map(p.productUoMs.map((u) => [u.uomID, u])));
    });
    return map;
  }, [products]);

  // Available products (not yet in items)
  const productOptions = useMemo(() => {
    return products.filter(
      (p) => !items.some((item) => item.productID === p.productID)
    );
  }, [products, items]);

  // Total amount calculation
  const totalAmount = useMemo(() => {
    return items.reduce(
      (sum, item) =>
        sum +
        (parseFloat(item.qtyOrdered) || 0) * (parseFloat(item.pricePerUom) || 0),
      0
    );
  }, [items]);

  return {
    items,
    setItems,
    addItem,
    removeItem,
    updateItem,
    productMap,
    productNameMap,
    uomMap,
    productOptions,
    totalAmount,
  };
}
