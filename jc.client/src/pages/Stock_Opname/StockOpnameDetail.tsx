import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { stockOpnameAPI } from "../../services/stock/api";
import type { StockOpname } from "../../types/stock/";
import StockOpnameForm from "./StockOpnameForm";

export default function StockOpnameDetail() {
  const { id } = useParams();
  const [data, setData] = useState<StockOpname | null>(null);

  useEffect(() => {
    if (!id) return;
    stockOpnameAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <StockOpnameForm mode="view" stockOpname={data} />;
}
