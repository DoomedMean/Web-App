import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { purchaseOrderAPI } from "../../services/purchase/api";
import type { PurchaseOrder } from "../../types/purchase";
import PurchaseOrderForm from "./PurchaseOrderForm";

export default function PurchaseOrderEdit() {
  const { id } = useParams();
  const [data, setData] = useState<PurchaseOrder | null>(null);

  useEffect(() => {
    if (!id) return;
    purchaseOrderAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <PurchaseOrderForm mode="edit" purchaseOrder={data} />;
}
