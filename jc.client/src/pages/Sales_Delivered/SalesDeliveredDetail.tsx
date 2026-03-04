import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import SalesDeliveredForm from "./SalesDeliveredForm";
import type { SalesDelivered } from "../../types/sales";
import { salesDeliveredAPI } from "../../services/sales/api";

export default function SalesDeliveredDetail() {
  const { id } = useParams();
  const [data, setData] = useState<SalesDelivered | null>(null);

  useEffect(() => {
    if (!id) return;
    salesDeliveredAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <SalesDeliveredForm mode="view" salesDelivered={data} />;
}
