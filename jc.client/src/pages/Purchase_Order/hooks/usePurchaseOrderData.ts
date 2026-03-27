import { useState, useEffect } from "react";
import {
  supplierAPI,
  productAPI,
  purchaseOrderTypeAPI,
  reasonAPI,
} from "../../../services/master/api";
import type {
  Supplier,
  Product,
  PurchaseOrderType,
  Reason,
} from "../../../types/master";

export function usePurchaseOrderData() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [types, setTypes] = useState<PurchaseOrderType[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [suppliersData, productsData, typesData] = await Promise.all([
          supplierAPI.getAll(),
          productAPI.getAll(),
          purchaseOrderTypeAPI.getAll(),
        ]);
        
        setSuppliers(suppliersData);
        setProducts(productsData);
        setTypes(typesData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    // Load reasons for void functionality
    reasonAPI.getAll().then(setReasons);
  }, []);

  return {
    suppliers,
    products,
    types,
    reasons,
    isLoading,
  };
}
