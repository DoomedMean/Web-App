import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { purchaseReceiptAPI } from "../../services/purchase/api";
import type { PurchaseReceipt } from "../../types/purchase/";
import PurchaseReceiptForm from "./PurchaseReceiptForm";

export default function PurchaseReceiptView() {
  const { id } = useParams();
  const [data, setData] = useState<PurchaseReceipt | null>(null);

  useEffect(() => {
    if (!id) return;
    purchaseReceiptAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <PurchaseReceiptForm mode="view" purchaseReceipt={data} />;
}
