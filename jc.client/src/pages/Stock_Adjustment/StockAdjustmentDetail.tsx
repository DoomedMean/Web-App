import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { stockAdjustmentAPI } from "../../services/stock/api";
import type { StockAdjustment } from "../../types/stock/";
import StockAdjustmentForm from "./StockAdjustmentForm";

export default function StockAdjustmentDetail() {
  const { id } = useParams();
  const [data, setData] = useState<StockAdjustment | null>(null);

  useEffect(() => {
    if (!id) return;
    stockAdjustmentAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <StockAdjustmentForm mode="view" stockAdjustment={data} />;
}
