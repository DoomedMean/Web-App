import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { purchaseReturnAPI } from "../../services/purchase/api";
import type { PurchaseReturn } from "../../types/purchase/";
import PurchaseReturnForm from "./PurchaseReturnForm";

export default function PurchaseReturnDetail() {
  const { id } = useParams();
  const [data, setData] = useState<PurchaseReturn | null>(null);

  useEffect(() => {
    if (!id) return;
    purchaseReturnAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <PurchaseReturnForm mode="view" purchaseReturn={data} />;
}
