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
  IconButton,
  Chip,
  Snackbar,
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
  const [selectedAddressId, setSelectedAddressId] = useState<number>(-1);
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [status, setStatus] = useState("WaitingPayment");
  const [note, setNote] = useState("");
  const [details, setDetails] = useState<DetailRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingAddress, setLoadingAddress] = useState(false);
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

  // Auto-select default address whenever selectedCustomer changes
  useEffect(() => {
    if (!selectedCustomer?.storeCustomerAddresses?.length) return;
    setSelectedAddressId((prev) => {
      if (prev !== -1) return prev; // keep manual selection
      const addr =
        selectedCustomer!.storeCustomerAddresses!.find((a) => a.isActive) ??
        selectedCustomer!.storeCustomerAddresses![0];
      return addr?.storeCustomerAddressID ?? -1;
    });
  }, [selectedCustomer]);

  const handleCustomerChange = async (c: StoreCustomerAccount | null) => {
    setSelectedCustomer(c);
    setSelectedAddressId(-1);
    setReceiverName("");
    setReceiverPhone("");
    if (!c) return;
    // Set preliminary values immediately so UI is responsive
    setReceiverName(c.storeCustomerAccountName);
    setReceiverPhone(c.phoneNumber);
    setLoadingAddress(true);
    try {
      const full = await storeCustomerAPI.getById(c.storeCustomerAccountID);
      // Replace with full data (includes addresses and accurate field values)
      setSelectedCustomer(full);
      setReceiverName(full.storeCustomerAccountName);
      setReceiverPhone(full.phoneNumber);
      const defaultAddr =
        full.storeCustomerAddresses?.find((a) => a.isActive) ??
        full.storeCustomerAddresses?.[0];
      setSelectedAddressId(defaultAddr?.storeCustomerAddressID ?? -1);
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Failed to load customer addresses.",
      );
    } finally {
      setLoadingAddress(false);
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
    if (!selectedCustomer) return setError("Tolong Pilih Customer.");
    if (selectedAddressId === -1)
      return setError("Tolong Pilih Alamat Pengiriman.");
    if (!receiverName) return setError("Tolong Masukkan Nama Penerima.");
    if (!receiverPhone)
      return setError("Tolong Masukkan Nomor Telepon Penerima.");
    if (details.length === 0)
      return setError("Tolong Tambahkan Setidaknya Satu Item.");
    if (details.some((d) => !d.productID || d.qty <= 0))
      return setError("Semua item harus memiliki jumlah yang valid.");

    const dto: CreateAdminOrderDto = {
      storeCustomerAccountID: selectedCustomer.storeCustomerAccountID,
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
                  isOptionEqualToValue={(option, value) =>
                    option.storeCustomerAccountID ===
                    value.storeCustomerAccountID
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
                  label={
                    loadingAddress
                      ? "Loading addresses..."
                      : "Delivery Address *"
                  }
                  size="small"
                  fullWidth
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(Number(e.target.value))}
                  disabled={!selectedCustomer || loadingAddress}
                >
                  <MenuItem value={-1}>-- Select Address --</MenuItem>
                  {(selectedCustomer?.storeCustomerAddresses ?? []).map((a) => (
                    <MenuItem
                      key={a.storeCustomerAddressID}
                      value={a.storeCustomerAddressID}
                    >
                      {a.address}
                      {a.isActive ? " ✓" : ""}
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
                  slotProps={{
                    htmlInput: {
                      maxLength: 255,
                    },
                  }}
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
            {details.length === 0 ? (
              <Box
                sx={{
                  py: 4,
                  textAlign: "center",
                  color: "text.secondary",
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2">
                  No items added. Tap "Add Item".
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {details.map((d, idx) => {
                  const product =
                    products.find((p) => p.productID === d.productID) ?? null;
                  return (
                    <Card
                      key={d.key}
                      variant="outlined"
                      sx={{ borderRadius: 1 }}
                    >
                      <CardContent
                        sx={{ pb: "12px !important", pt: 1.5, px: 1.5 }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          mb={1}
                        >
                          <Chip
                            label={`Item ${idx + 1}`}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => removeDetail(d.key)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>

                        <Stack spacing={1}>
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
                                label="Product"
                                placeholder="Select product"
                              />
                            )}
                          />

                          {d.productID ? (
                            <TextField
                              select
                              label="UoM"
                              size="small"
                              fullWidth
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
                          ) : null}

                          <Stack direction="row" spacing={1}>
                            <TextField
                              type="number"
                              label="Qty"
                              size="small"
                              fullWidth
                              value={d.qty === 0 ? "" : d.qty}
                              onChange={(e) =>
                                updateDetail(
                                  d.key,
                                  "qty",
                                  e.target.value === ""
                                    ? 0
                                    : Number(e.target.value),
                                )
                              }
                              onBlur={() => {
                                if (!d.qty || d.qty < 1)
                                  updateDetail(d.key, "qty", 1);
                              }}
                              onKeyDown={(e) => {
                                if (["e", "E", "-", "+", "."].includes(e.key))
                                  e.preventDefault();
                              }}
                              inputProps={{ min: 1 }}
                            />
                            <TextField
                              type="number"
                              label="Price/UoM"
                              size="small"
                              fullWidth
                              value={d.pricePerUom}
                              onChange={(e) =>
                                updateDetail(
                                  d.key,
                                  "pricePerUom",
                                  Number(e.target.value),
                                )
                              }
                              inputProps={{ min: 0 }}
                            />
                          </Stack>

                          <Stack
                            direction="row"
                            justifyContent="flex-end"
                            alignItems="center"
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              mr={0.5}
                            >
                              Subtotal:
                            </Typography>
                            <Typography fontWeight={600}>
                              {formatCurrency(d.qty * d.pricePerUom)}
                            </Typography>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    px: 1,
                    pt: 0.5,
                  }}
                >
                  <Typography variant="body2" color="text.secondary" mr={1}>
                    Grand Total:
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    {formatCurrency(totalPrice)}
                  </Typography>
                </Box>
              </Stack>
            )}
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
            disabled={loading || loadingAddress}
          >
            Create Order
          </Button>
        </Stack>
      </Box>

      <Snackbar
        open={!!error}
        onClose={() => setError("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        autoHideDuration={6000}
      >
        <Alert
          severity="error"
          onClose={() => setError("")}
          sx={{ width: "100%" }}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
}
