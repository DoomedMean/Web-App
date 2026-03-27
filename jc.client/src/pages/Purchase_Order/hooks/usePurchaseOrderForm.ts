import { useState } from "react";

interface PurchaseOrderForm {
  supplierID: number;
  purchaseOrderTypeID: number;
  orderDate: string;
  status: string;
}

export function usePurchaseOrderForm() {
  const [form, setForm] = useState<PurchaseOrderForm>({
    supplierID: 0,
    purchaseOrderTypeID: 0,
    orderDate: new Date().toISOString().split("T")[0],
    status: "Approve",
  });

  const updateForm = (updates: Partial<PurchaseOrderForm>) => {
    setForm((prev) => ({ ...prev, ...updates }));
  };

  return {
    form,
    updateForm,
    setForm,
  };
}
