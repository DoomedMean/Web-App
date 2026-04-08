import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { StoreCustomerOrder } from "../../../types/ecommerce";
import { storeCustomerOrderAPI } from "../../../services/ecommerce/api";
import {
  Box,
  Container,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  MenuItem,
  TextField,
} from "@mui/material";
import { ArrowBack as BackIcon, Save as SaveIcon } from "@mui/icons-material";

const STATUS_OPTIONS = [
  "WaitingPayment",
  "VerifyingPayment",
  "Paid",
  "ReadyForShipment",
  "Shipping",
  "Delivered",
  "Completed",
  "Void",
  "Returned",
  "Refund",
];

const STATUS_COLORS: Record<
  string,
  "default" | "warning" | "info" | "success" | "error"
> = {
  WaitingPayment: "warning",
  Paid: "info",
  Processing: "info",
  Shipped: "info",
  Delivered: "success",
  Cancelled: "error",
};

export default function StoreCustomerOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<StoreCustomerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState("");

  useEffect(() => {
    if (!id) return;
    storeCustomerOrderAPI
      .getById(Number(id))
      .then((data) => {
        setOrder(data);
        setStatus(data.status ?? "");
      })
      .catch(() => setError("Failed to load order detail."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!order) return;
    setSaving(true);
    setSaveSuccess("");
    setError("");
    try {
      // updateStatus needs the store customer account ID (GUID), not the integer ID
      // We pass the storeCustomerOrderNo as transactionNo
      await storeCustomerOrderAPI.updateStatus(
        String(order.storeCustomerID),
        order.storeCustomerOrderNo ?? "",
        status,
      );
      setOrder((prev) => (prev ? { ...prev, status } : prev));
      setSaveSuccess("Status updated successfully.");
    } catch {
      setError("Failed to update status.");
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  if (loading)
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress />
      </Box>
    );

  if (error && !order)
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      </Container>
    );

  if (!order) return null;

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 3 }}>
        <Stack direction="row" alignItems="center" spacing={2} mb={3}>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate("/ecommerce/orders")}
          >
            Back
          </Button>
          <Typography variant="h5" fontWeight={600}>
            Order Detail —{" "}
            {order.storeCustomerOrderNo ?? `#${order.storeCustomerOrderID}`}
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {saveSuccess && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setSaveSuccess("")}
          >
            {saveSuccess}
          </Alert>
        )}

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Order Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Order No
                </Typography>
                <Typography fontWeight={500}>
                  {order.storeCustomerOrderNo ?? "-"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Order Date
                </Typography>
                <Typography>
                  {new Date(order.createdAt).toLocaleString("id-ID")}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Receiver Name
                </Typography>
                <Typography>{order.receiverName}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Receiver Phone
                </Typography>
                <Typography>{order.receiverPhoneNumber}</Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="caption" color="text.secondary">
                  Delivery Address
                </Typography>
                <Typography>{order.receiverAddress}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Payment Method
                </Typography>
                <Typography>{order.paymentMethod}</Typography>
              </Grid>
              {order.note && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Note
                  </Typography>
                  <Typography>{order.note}</Typography>
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="caption" color="text.secondary">
                  Total Price
                </Typography>
                <Typography fontWeight={500}>
                  {formatCurrency(order.totalPrice)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="caption" color="text.secondary">
                  Discount
                </Typography>
                <Typography>{formatCurrency(order.totalDiscount)}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="caption" color="text.secondary">
                  Final Price
                </Typography>
                <Typography fontWeight={600} color="primary">
                  {formatCurrency(order.finalPrice)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Current Status
                </Typography>
                <Box>
                  <Chip
                    label={order.status ?? "-"}
                    color={STATUS_COLORS[order.status ?? ""] ?? "default"}
                    size="small"
                  />
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Update Status
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack direction="row" spacing={2} alignItems="center">
              <TextField
                select
                label="New Status"
                size="small"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                sx={{ width: 220 }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="contained"
                startIcon={
                  saving ? <CircularProgress size={16} /> : <SaveIcon />
                }
                onClick={handleUpdateStatus}
                disabled={saving || status === order.status}
              >
                Save Status
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Order Items
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {!order.details || order.details.length === 0 ? (
              <Typography color="text.secondary">No items.</Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>Product Code</TableCell>
                      <TableCell>Product Name</TableCell>
                      <TableCell>UoM</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Price / UoM</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.details.map((d, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{d.productCode}</TableCell>
                        <TableCell>{d.productName}</TableCell>
                        <TableCell>{d.uomName}</TableCell>
                        <TableCell align="right">{d.qty}</TableCell>
                        <TableCell align="right">
                          {formatCurrency(d.pricePerUom)}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(d.totalPriceItem)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}
