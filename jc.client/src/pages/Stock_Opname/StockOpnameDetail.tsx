import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { stockAdjustmentAPI } from "../../services/stock/api";
import type { StockAdjustment } from "../../types/stock/";
import StockOpnameForm from "./StockOpnameForm";

export default function StockOpnameDetail() {
  const { id } = useParams();
  const [data, setData] = useState<StockAdjustment | null>(null);

  useEffect(() => {
    if (!id) return;
    stockAdjustmentAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <StockOpnameForm mode="view" stockAdjustment={data} />;
}
