import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { salesReturnAPI } from "../../services/sales/api";
import type { SalesReturn } from "../../types/sales";
import SalesReturnForm from "./SalesReturnForm";

export default function SalesReturnDetail() {
  const { id } = useParams();
  const [data, setData] = useState<SalesReturn | null>(null);

  useEffect(() => {
    if (!id) return;
    salesReturnAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <SalesReturnForm mode="view" salesReturn={data} />;
}
