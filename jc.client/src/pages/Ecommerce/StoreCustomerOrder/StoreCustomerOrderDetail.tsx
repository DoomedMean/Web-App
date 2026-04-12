import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { StoreCustomerOrder, InsufficientStockItem } from "../../../types/ecommerce";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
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

const STATUS_STYLES: Record<string, { bgcolor: string; color: string }> = {
  WaitingPayment: { bgcolor: "#FFA726", color: "#fff" },
  VerifyingPayment: { bgcolor: "#FF7043", color: "#fff" },
  Paid: { bgcolor: "#29B6F6", color: "#fff" },
  ReadyForShipment: { bgcolor: "#AB47BC", color: "#fff" },
  Shipping: { bgcolor: "#5C6BC0", color: "#fff" },
  Delivered: { bgcolor: "#26A69A", color: "#fff" },
  Completed: { bgcolor: "#66BB6A", color: "#fff" },
  Void: { bgcolor: "#EF5350", color: "#fff" },
  Returned: { bgcolor: "#EC407A", color: "#fff" },
  Refund: { bgcolor: "#8D6E63", color: "#fff" },
};

export default function StoreCustomerOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<StoreCustomerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    severity: "success" | "error";
  } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [insufficientItems, setInsufficientItems] = useState<InsufficientStockItem[] | null>(null);

  const PRE_FULFILLMENT = ["WaitingPayment", "VerifyingPayment", "Paid"];
  const willReduceStock =
    PRE_FULFILLMENT.includes(order?.status ?? "") &&
    !PRE_FULFILLMENT.includes(status);

  useEffect(() => {
    if (!id) return;
    storeCustomerOrderAPI
      .getById(Number(id))
      .then((data) => {
        setOrder(data);
        setStatus(data.status ?? "");
      })
      .catch((err: any) =>
        setError(err.response?.data?.message ?? "Failed to load order detail."),
      )
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!order) return;
    setSaving(true);
    setConfirmOpen(false);
    try {
      await storeCustomerOrderAPI.updateStatus(
        order.storeCustomerAccountID,
        order.storeCustomerOrderNo ?? "",
        status,
      );
      setOrder((prev) => (prev ? { ...prev, status } : prev));
      setToast({
        message: "Status updated successfully.",
        severity: "success",
      });
    } catch (err: any) {
      const items: InsufficientStockItem[] | undefined = err.response?.data?.insufficientItems;
      if (items && items.length > 0) {
        setInsufficientItems(items);
      } else {
        setToast({
          message: err.response?.data?.message ?? "Failed to update status.",
          severity: "error",
        });
      }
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
                    size="small"
                    sx={
                      STATUS_STYLES[order.status ?? ""] ?? {
                        bgcolor: "grey.400",
                        color: "#fff",
                      }
                    }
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
                onClick={() => setConfirmOpen(true)}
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

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm Status Change</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Change status from <strong>{order.status}</strong> to{" "}
            <strong>{status}</strong>?
          </DialogContentText>
          {willReduceStock && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              This action will <strong>reduce stock quantity</strong> in the
              system if it has not been reduced yet.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color={willReduceStock ? "warning" : "primary"}
            onClick={handleUpdateStatus}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Insufficient Stock Dialog */}
      <Dialog
        open={!!insufficientItems}
        onClose={() => setInsufficientItems(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: "error.main" }}>Insufficient Stock</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 1 }}>
            The following items do not have enough stock to fulfil this order:
          </DialogContentText>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  {/*<TableCell>UoM</TableCell>*/}
                  <TableCell align="right">Ordered</TableCell>
                  <TableCell align="right">Available</TableCell>
                  <TableCell align="right">Shortage</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {insufficientItems?.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{item.productName}</Typography>
                      <Typography variant="caption" color="text.secondary">{item.productCode}</Typography>
                    </TableCell>
                    {/*<TableCell>{item.uomName}</TableCell>*/}
                    <TableCell align="right">
                      <Typography variant="body2">{item.required}</Typography>
                      <Typography variant="caption" color="text.secondary">({item.orderQty} {item.uomName})</Typography>
                    </TableCell>
                    <TableCell align="right">{item.available}</TableCell>
                    <TableCell align="right" sx={{ color: "error.main", fontWeight: 600 }}>
                      -{item.shortage}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInsufficientItems(null)} variant="contained">
            OK
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!toast}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        autoHideDuration={6000}
      >
        <Alert
          severity={toast?.severity}
          onClose={() => setToast(null)}
          sx={{ width: "100%" }}
          variant="filled"
        >
          {toast?.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
