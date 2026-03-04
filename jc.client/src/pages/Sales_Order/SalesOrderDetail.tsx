import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import SalesOrderForm from "./SalesOrderForm";
import type { SalesOrder } from "../../types/sales";
import { salesOrderAPI } from "../../services/sales/api";

export default function SalesOrderDetail() {
  const { id } = useParams();
  const [data, setData] = useState<SalesOrder | null>(null);

  useEffect(() => {
    if (!id) return;
    salesOrderAPI.getById(+id).then(setData);
  }, [id]);
  if (!data) return null;
  return <SalesOrderForm mode="view" salesOrder={data} />;
}
