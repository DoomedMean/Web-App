import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Button,
  Stack,
  Typography,
  Paper,
  Autocomplete,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useTheme,
  useMediaQuery,
  Tooltip,
  IconButton,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";

import {
  locationAPI,
  customerAPI,
  productAPI,
} from "../../services/master/api";
import { salesOrderAPI } from "../../services/sales/api";

import type {
  Location,
  Customer,
  Product,
  ProductUoM,
} from "../../types/master";
import type { SalesOrderForm, SalesOrder } from "../../types/sales";

import { showNotification } from "../../utils/notifications";

interface Props {
  mode: "create" | "edit" | "view";
  salesOrder?: SalesOrder;
}

export default function SalesOrderForm({ mode, salesOrder }: Props) {
  const navigate = useNavigate();
  const isNew = mode === "create";
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);

  const [form, setForm] = useState<SalesOrderForm>({
    salesOrderID: undefined,
    salesOrderNo: undefined,
    customerID: 0,
    locationID: 1,
    orderDate: new Date().toISOString().split("T")[0],
    status: "Approved",
    details: [],
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (isNew) {
      customerAPI.getAll().then(setCustomers);
      locationAPI.getAll().then(setLocations);
      productAPI.getAll().then(setProducts);
    }
  }, []);

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && salesOrder) {
      setForm({
        salesOrderID: salesOrder.salesOrderID,
        salesOrderNo: salesOrder.salesOrderNo,
        customerID: salesOrder.customerID,
        locationID: salesOrder.locationID,
        orderDate: salesOrder.orderDate,
        status: salesOrder.status,
        details:
          salesOrder.details?.map((d) => ({
            productID: d.productID,
            uomID: d.uomID,
            qty: d.qtyOrder,
            pricePerUom: d.pricePerUom,
          })) || [],
      });
    }
  }, [mode, salesOrder]);

  /* ================= CALCULATION ================= */

  const totalAmount = useMemo(() => {
    return form?.details?.reduce(
      (sum, i) => sum + i.qty * (i.pricePerUom || 0),
      0,
    );
  }, [form?.details]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.locationID < 0)
      return showNotification({
        title: "Validation",
        message: "Location required",
        type: "error",
        allowDismiss: false,
      });

    if (form.customerID < 0)
      return showNotification({
        title: "Validation",
        message: "Customer required",
        type: "error",
        allowDismiss: false,
      });

    let cleandetail = form.details.filter((u) => u.productID > 0 && u.qty > 0);

    const payload = {
      ...form,
      details: cleandetail,
    };

    try {
      if (mode === "create") {
        await salesOrderAPI.create(payload);
      } else {
        await salesOrderAPI.update(salesOrder!.salesOrderID!, payload);
      }

      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: err.response?.data?.message || "Failed",
        type: "error",
        allowDismiss: false,
      });
    }
  };

  const addItem = () =>
    setForm((p) => ({
      ...p,
      details: [
        ...p.details,
        {
          productID: 0,
          uomID: 0,
          qty: 1,
          pricePerUom: 0,
        },
      ],
    }));

  const removeItem = (i: number) =>
    setForm((p) => ({
      ...p,
      details: p.details.filter((_, idx) => idx !== i),
    }));

  /* ================= UI ================= */

  return (
    <Container
      maxWidth="lg"
      sx={{
        py: { xs: 2, sm: 4 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Stack spacing={3}>
        <Typography sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}>
          {mode === "create"
            ? "Create Sales Order"
            : mode === "edit"
              ? "Edit Sales Order"
              : "Sales Order Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {!isNew && (
              <TextField
                type="text"
                label="Sales Order No."
                value={salesOrder?.salesOrderNo}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Customer"
                  value={salesOrder?.customerName}
                  disabled
                />
                <TextField
                  label="Location"
                  value={salesOrder?.locationName}
                  disabled
                />
              </>
            ) : (
              <>
                <Autocomplete
                  options={locations}
                  getOptionLabel={(o: Location) => o.locationName}
                  value={
                    locations.find((l) => l.locationID === form?.locationID) ||
                    null
                  }
                  onChange={(_, v) => {
                    if (!v) return;
                    setForm({
                      ...form,
                      locationID: v.locationID!,
                    });
                  }}
                  renderInput={(p) => <TextField {...p} label="Location" />}
                  disabled={!isNew}
                />

                <Autocomplete
                  options={customers}
                  getOptionLabel={(o: Customer) => o.customerName}
                  value={
                    customers.find((c) => c.customerID === form?.customerID) ||
                    null
                  }
                  onChange={(_, v) => {
                    if (!v) return;
                    setForm({
                      ...form,
                      customerID: v.customerID!,
                    });
                  }}
                  renderInput={(p) => <TextField {...p} label="Customer" />}
                  disabled={!isNew}
                />

                <TextField
                  type="date"
                  label="Order Date"
                  value={form.orderDate}
                  onChange={(e) =>
                    setForm({ ...form, orderDate: e.target.value })
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isNew}
                />
              </>
            )}
          </Stack>
        </Paper>

        {/* ITEMS */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>
                Items
              </Typography>

              {!isView && (
                <>
                  {!isMobile ? (
                    <Button startIcon={<Add />} onClick={addItem}>
                      Add Item
                    </Button>
                  ) : (
                    <Tooltip title="Add Item">
                      <IconButton color="primary" onClick={addItem}>
                        <Add />
                      </IconButton>
                    </Tooltip>
                  )}
                </>
              )}
            </Stack>

            {form.details.map((detail, i) => {
              return (
                <Paper key={i} variant="outlined" sx={{ p: 2 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems="center"
                  >
                    {isView ? (
                      <>
                        <TextField
                          label="Product"
                          value={salesOrder?.details?.[i]?.productName || "-"}
                          disabled
                        />
                        <TextField
                          label="UoM"
                          value={salesOrder?.details?.[i]?.uomName || "-"}
                          disabled
                        />
                      </>
                    ) : (
                      <>
                        <Autocomplete
                          fullWidth
                          options={products}
                          getOptionLabel={(o: Product) => o.productName}
                          value={
                            products.find(
                              (p) => p.productID === detail.productID,
                            ) || null
                          }
                          onChange={(_, v) => {
                            if (!v) return;
                            setForm({
                              ...form,
                              details: form.details.map((d, idx) =>
                                idx === i
                                  ? {
                                      ...d,
                                      productID: v.productID!,
                                    }
                                  : d,
                              ),
                            });
                          }}
                          renderInput={(p) => (
                            <TextField {...p} label="Product" />
                          )}
                          disabled={!isNew}
                          sx={{ flex: 2 }}
                        />

                        <Autocomplete
                          fullWidth
                          options={
                            products.find(
                              (p) => p.productID === detail.productID,
                            )?.productUoMs || []
                          }
                          getOptionLabel={(o) => o.uomName}
                          value={
                            products
                              .find(
                                (p: Product) =>
                                  p.productID === detail.productID,
                              )
                              ?.productUoMs.find(
                                (u: ProductUoM) => u.uomID === detail.uomID,
                              ) || null
                          }
                          onChange={(_, v) =>
                            setForm((prev) => ({
                              ...prev,
                              details: prev.details.map((d, idx) =>
                                idx === i
                                  ? {
                                      ...d,
                                      uomID: v?.uomID || 0,
                                      pricePerOrder:
                                        v?.purchase_price?.toString() || "0",
                                    }
                                  : d,
                              ),
                            }))
                          }
                          renderInput={(p) => <TextField {...p} label="UoM" />}
                          disabled={!detail.productID}
                          sx={{
                            display: detail.productID ? "block" : "none",
                            flex: 1,
                          }}
                        />
                      </>
                    )}

                    <TextField
                      label="Price (@UoM)"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={
                        products
                          .find((p) => p.productID === detail.productID)
                          ?.productUoMs.find((u) => u.uomID === detail.uomID)
                          ?.selling_price ||
                        detail.pricePerUom ||
                        ""
                      }
                      disabled={isView}
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-", ","].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^\d.]/g, "");
                        if ((value.match(/\./g) || []).length > 1) return;
                        setForm({
                          ...form,
                          details: form.details.map((d, idx) =>
                            idx === i
                              ? {
                                  ...d,
                                  pricePerUom: value === "" ? 0 : Number(value),
                                }
                              : d,
                          ),
                        });
                      }}
                      sx={{
                        display: detail.productID ? "block" : "none",
                        flex: 1,
                      }}
                    />

                    <TextField
                      label="Qty Order"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={detail.qty}
                      disabled={isView}
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-", ","].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^\d.]/g, "");
                        if ((raw.match(/\./g) || []).length > 1) return;

                        const value = raw === "" ? 0 : Number(raw);

                        setForm({
                          ...form,
                          details: form.details.map((d, idx) =>
                            idx === i
                              ? {
                                  ...d,
                                  qty: value,
                                }
                              : d,
                          ),
                        });
                      }}
                      sx={{
                        display: detail.productID ? "block" : "none",
                        flex: 1,
                      }}
                    />
                    {!isView && (
                      <Button
                        color="error"
                        startIcon={<Delete />}
                        onClick={() => removeItem(i)}
                      >
                        Remove
                      </Button>
                    )}
                  </Stack>
                </Paper>
              );
            })}

            <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>
              Total: Rp {totalAmount.toLocaleString("en-ID")}
            </Typography>
          </Stack>
        </Paper>

        {isNew && (
          <Button
            fullWidth={isMobile}
            variant="contained"
            size="large"
            onClick={handleSubmit}
          >
            Save Sales Order
          </Button>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          fullWidth={isMobile}
          onClick={() => navigate("/sales-orders")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>Sales Order saved successfully.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSuccess(false)}>Stay</Button>
          <Button variant="contained" onClick={() => navigate("/sales-orders")}>
            Go to List
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
