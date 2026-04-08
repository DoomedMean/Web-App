import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type {
  StoreCustomerAccount,
  AdminOrderDetailDto,
  CreateAdminOrderDto,
} from "../../../types/ecommerce";
import type { Product } from "../../../types/master";
import {
  storeCustomerAPI,
  storeCustomerOrderAPI,
} from "../../../services/ecommerce/api";
import { productAPI } from "../../../services/master/api";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Alert,
  Card,
  CardContent,
  Grid,
  Stack,
  MenuItem,
  Divider,
  CircularProgress,
  Autocomplete,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import {
  ArrowBack as BackIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";

const PAYMENT_METHODS = [
  "CASH",
  "Transfer Bank",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
  "QRIS",
];
const STATUS_OPTIONS = [
  "WaitingPayment",
  "VerifyingPayment",
  "Paid",
  "Shipping",
  "Completed",
  "Void",
  "Returned",
  "Refund",
];

interface DetailRow extends AdminOrderDetailDto {
  key: number;
}

export default function StoreCustomerOrderCreate() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<StoreCustomerAccount[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] =
    useState<StoreCustomerAccount | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number>(0);
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank");
  const [status, setStatus] = useState("WaitingPayment");
  const [note, setNote] = useState("");
  const [details, setDetails] = useState<DetailRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [rowKey, setRowKey] = useState(0);

  useEffect(() => {
    Promise.all([storeCustomerAPI.getAll(), productAPI.getAll(true)])
      .then(([c, p]) => {
        setCustomers(c);
        setProducts(p);
      })
      .catch(() => setError("Failed to load data."))
      .finally(() => setLoadingData(false));
  }, []);

  const handleCustomerChange = (c: StoreCustomerAccount | null) => {
    setSelectedCustomer(c);
    setSelectedAddressId(0);
    if (c) {
      setReceiverName(c.storeCustomerAccountName);
      setReceiverPhone(c.phoneNumber);
    }
  };

  const addDetailRow = () => {
    setDetails((prev) => [
      ...prev,
      {
        key: rowKey,
        productID: 0,
        productCode: "",
        productName: "",
        uomID: 0,
        uomCode: "",
        uomName: "",
        qty: 1,
        pricePerUom: 0,
      },
    ]);
    setRowKey((k) => k + 1);
  };

  const removeDetail = (key: number) => {
    setDetails((prev) => prev.filter((d) => d.key !== key));
  };

  const updateDetail = (
    key: number,
    field: keyof AdminOrderDetailDto,
    value: any,
  ) => {
    setDetails((prev) =>
      prev.map((d) => (d.key === key ? { ...d, [field]: value } : d)),
    );
  };

  const handleProductSelect = (key: number, product: Product | null) => {
    if (!product) return;
    const uom = product.productUoMs?.[0];
    setDetails((prev) =>
      prev.map((d) =>
        d.key === key
          ? {
              ...d,
              productID: product.productID,
              productCode: product.productCode,
              productName: product.productName,
              uomID: uom?.uomID ?? 0,
              uomCode: uom?.uomCode ?? "",
              uomName: uom?.uomName ?? "",
              pricePerUom: uom?.selling_price ?? 0,
            }
          : d,
      ),
    );
  };

  const totalPrice = details.reduce((sum, d) => sum + d.qty * d.pricePerUom, 0);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  const handleSubmit = async () => {
    if (!selectedCustomer) return setError("Please select a customer.");
    if (!selectedAddressId)
      return setError("Please select a delivery address.");
    if (!receiverName) return setError("Receiver name is required.");
    if (!receiverPhone) return setError("Receiver phone is required.");
    if (details.length === 0) return setError("Please add at least one item.");
    if (details.some((d) => !d.productID || d.qty <= 0))
      return setError("All items must have a valid product and quantity.");

    const dto: CreateAdminOrderDto = {
      storeCustomerID: selectedCustomer.storeCustomerID,
      receiverName,
      receiverPhoneNumber: receiverPhone,
      storeCustomerAddressID: selectedAddressId,
      paymentMethod,
      note: note || undefined,
      status,
      details: details.map(({ key: _key, ...d }) => d),
    };

    setLoading(true);
    setError("");
    try {
      await storeCustomerOrderAPI.createAdminOrder(dto);
      navigate("/ecommerce/orders");
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to create order.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingData)
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress />
      </Box>
    );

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
            Create New Order
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Customer & Receiver
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  options={customers}
                  getOptionLabel={(c) =>
                    `${c.storeCustomerAccountName} (${c.email})`
                  }
                  value={selectedCustomer}
                  onChange={(_, v) => handleCustomerChange(v)}
                  renderInput={(params) => (
                    <TextField {...params} label="Customer *" size="small" />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Delivery Address *"
                  size="small"
                  fullWidth
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(Number(e.target.value))}
                  disabled={!selectedCustomer}
                >
                  <MenuItem value={0}>-- Select Address --</MenuItem>
                  {(selectedCustomer?.storeCustomerAddresses ?? [])
                    .filter((a) => a.isActive)
                    .map((a) => (
                      <MenuItem
                        key={a.storeCustomerAddressID}
                        value={a.storeCustomerAddressID}
                      >
                        {a.address}
                      </MenuItem>
                    ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Receiver Name *"
                  size="small"
                  fullWidth
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Receiver Phone *"
                  size="small"
                  fullWidth
                  value={receiverPhone}
                  onChange={(e) => setReceiverPhone(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  label="Payment Method"
                  size="small"
                  fullWidth
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  label="Status"
                  size="small"
                  fullWidth
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Note"
                  size="small"
                  fullWidth
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight={600}>
                Order Items
              </Typography>
              <Button
                startIcon={<AddIcon />}
                size="small"
                onClick={addDetailRow}
              >
                Add Item
              </Button>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell sx={{ minWidth: 220 }}>Product</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>UoM</TableCell>
                    <TableCell sx={{ width: 90 }} align="right">
                      Qty
                    </TableCell>
                    <TableCell sx={{ width: 140 }} align="right">
                      Price/UoM
                    </TableCell>
                    <TableCell align="right">Subtotal</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {details.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        align="center"
                        sx={{ color: "text.secondary" }}
                      >
                        No items added. Click "Add Item".
                      </TableCell>
                    </TableRow>
                  ) : (
                    details.map((d, idx) => {
                      const product =
                        products.find((p) => p.productID === d.productID) ??
                        null;
                      return (
                        <TableRow key={d.key}>
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell>
                            <Autocomplete
                              options={products}
                              getOptionLabel={(p) =>
                                `${p.productCode} - ${p.productName}`
                              }
                              value={product}
                              onChange={(_, v) => handleProductSelect(d.key, v)}
                              size="small"
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  placeholder="Select product"
                                />
                              )}
                            />
                          </TableCell>
                          <TableCell>
                            {d.productID ? (
                              <TextField
                                select
                                size="small"
                                value={d.uomID}
                                onChange={(e) => {
                                  const uom = products
                                    .find((p) => p.productID === d.productID)
                                    ?.productUoMs.find(
                                      (u) => u.uomID === Number(e.target.value),
                                    );
                                  if (uom) {
                                    updateDetail(d.key, "uomID", uom.uomID);
                                    updateDetail(d.key, "uomCode", uom.uomCode);
                                    updateDetail(d.key, "uomName", uom.uomName);
                                    updateDetail(
                                      d.key,
                                      "pricePerUom",
                                      uom.selling_price,
                                    );
                                  }
                                }}
                                fullWidth
                              >
                                {(
                                  products.find(
                                    (p) => p.productID === d.productID,
                                  )?.productUoMs ?? []
                                ).map((u) => (
                                  <MenuItem key={u.uomID} value={u.uomID}>
                                    {u.uomName}
                                  </MenuItem>
                                ))}
                              </TextField>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={d.qty}
                              onChange={(e) =>
                                updateDetail(
                                  d.key,
                                  "qty",
                                  Math.max(1, Number(e.target.value)),
                                )
                              }
                              inputProps={{
                                min: 1,
                                style: { textAlign: "right" },
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={d.pricePerUom}
                              onChange={(e) =>
                                updateDetail(
                                  d.key,
                                  "pricePerUom",
                                  Number(e.target.value),
                                )
                              }
                              inputProps={{
                                min: 0,
                                style: { textAlign: "right" },
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {formatCurrency(d.qty * d.pricePerUom)}
                          </TableCell>
                          <TableCell>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeDetail(d.key)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                  {details.length > 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        align="right"
                        sx={{ fontWeight: 600 }}
                      >
                        Total
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {formatCurrency(totalPrice)}
                      </TableCell>
                      <TableCell />
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        <Stack direction="row" justifyContent="flex-end" spacing={2}>
          <Button
            variant="outlined"
            onClick={() => navigate("/ecommerce/orders")}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={16} /> : <SaveIcon />}
            onClick={handleSubmit}
            disabled={loading}
          >
            Create Order
          </Button>
        </Stack>
      </Box>
    </Container>
  );
}
