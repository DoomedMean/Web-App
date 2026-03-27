import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Container, CircularProgress, Stack, Typography, Box } from "@mui/material";
import { purchaseOrderAPI } from "../../services/purchase/api";
import type { PurchaseOrder } from "../../types/purchase/";
import PurchaseOrderForm from "./PurchaseOrderForm";

export default function PurchaseOrderView() {
  const { id } = useParams();
  const [data, setData] = useState<PurchaseOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    purchaseOrderAPI
      .getById(+id)
      .then((response) => {
        if (isMounted) {
          setData(response);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.message || "Failed to load purchase order");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box
          sx={{
            minHeight: 400,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Stack alignItems="center" spacing={2}>
            <CircularProgress />
            <Typography>Loading purchase order...</Typography>
          </Stack>
        </Box>
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography color="error">
          {error || "Purchase order not found"}
        </Typography>
      </Container>
    );
  }

  return <PurchaseOrderForm mode="view" purchaseOrder={data} />;
}
