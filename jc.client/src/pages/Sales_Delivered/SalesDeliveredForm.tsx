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
} from "@mui/material";

import { reasonAPI } from "../../services/master/api";
import { salesOrderAPI, salesDeliveredAPI } from "../../services/sales/api";
import { usePermissions } from "../../hooks/usePermissions";
import type { Reason } from "../../types/master";
import type {
  SalesOrder,
  SalesDelivered,
  SalesDeliveredForm,
} from "../../types/sales";

import { showNotification } from "../../utils/notifications";

interface Props {
  mode: "create" | "edit" | "view";
  salesDelivered?: SalesDelivered;
}

export default function SalesDeliveredForm({ mode, salesDelivered }: Props) {
  const navigate = useNavigate();
  const isNew = mode === "create";
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { canAdd, canUpdate } = usePermissions();
  const hasAddPermission = canAdd("SalesDelivery");
  const hasUpdatePermission = canUpdate("SalesDelivery");

  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [id, setId] = useState<number | null>(null);
  const [voidConfirmation, setVoidConfirmation] = useState(false);
  const [voidForm, setVoidForm] = useState({
    reasonID: 0,
    description: "",
  });
  const [form, setForm] = useState<SalesDeliveredForm>({
    salesDeliveryID: undefined,
    salesDeliveryNo: undefined,
    salesOrderID: 0,
    customerID: 0,
    locationID: 1,
    deliveryDate: new Date().toISOString().split("T")[0],
    status: "Approve",
    details: [],
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (isNew) {
      salesOrderAPI.getAvailablesSOs().then(setSalesOrders);
    }
  }, []);

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && salesDelivered) {
      reasonAPI.getAll().then(setReasons);
      setForm({
        salesDeliveryID: salesDelivered.salesDeliveryID,
        salesDeliveryNo: salesDelivered.salesDeliveryNo,
        salesOrderID: salesDelivered.salesOrderID,
        customerID: salesDelivered.customerID,
        locationID: salesDelivered.locationID,
        deliveryDate: salesDelivered.deliveryDate,
        status: salesDelivered.status,
        details:
          salesDelivered.details?.map((d) => ({
            productID: d.productID,
            uomID: d.uomID,
            qty: d.qtyDelivered,
            pricePerUom: d.pricePerUom,
          })) || [],
      });
    }
  }, [mode, salesDelivered]);

  /* ================= LOOKUP ================= */

  const selectedDO = useMemo(
    () => salesOrders.find((s) => s.salesOrderID === form.salesOrderID),
    [salesOrders, form.salesOrderID],
  );

  const productLookup = useMemo(() => {
    const map = new Map<number, any>();

    selectedDO?.details?.forEach((d) => {
      map.set(d.productID, d);
    });

    salesDelivered?.details?.forEach((d) => {
      map.set(d.productID, d);
    });

    return map;
  }, [selectedDO, salesDelivered]);

  /* ================= CALCULATION ================= */

  const totalAmount = useMemo(() => {
    return form?.details?.reduce(
      (sum, i) => sum + i.qty * (i.pricePerUom || 0),
      0,
    );
  }, [form?.details]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if ((form?.locationID ?? 0) <= 0)
      return showNotification({
        title: "Validation",
        message: "Location required",
        type: "error",
        allowDismiss: false,
      });

    if ((form?.salesOrderID ?? 0) <= 0)
      return showNotification({
        title: "Validation",
        message: "Sales Order required",
        type: "error",
        allowDismiss: false,
      });

    let cleandetail = form.details.filter((u) => u.productID > 0 && u.qty > 0);

    if (cleandetail.length === 0) {
      return showNotification({
        title: "Validation",
        message: "At least 1 item with qty > 0 is required",
        type: "error",
        allowDismiss: false,
      });
    }

    for (const d of cleandetail) {
      const lookup = productLookup.get(d.productID);
      const OutstandingQty =
        (lookup?.qtyOrder ?? 0) - (lookup?.qtyReceipt ?? 0);
      if (d.qty > OutstandingQty)
        return showNotification({
          title: "Validation",
          message: "Total of Qty cannot be more than Outstanding Qty",
          type: "error",
          allowDismiss: false,
        });
    }

    const payload = {
      ...form,
      details: cleandetail,
    };

    console.log(payload);

    try {
      let response;
      if (mode === "create") {
        response = await salesDeliveredAPI.create(payload);
        console.log(response);
        setId(response!.salesDeliveryID!);
      } else {
        response = await salesDeliveredAPI.update(
          salesDelivered!.salesDeliveryID!,
          payload,
        );
        setId(salesDelivered!.salesDeliveryID!);
      }

      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to save sales delivered"}`,
        type: "error",
        allowDismiss: false,
      });
    }
  };

  const handleVoid = async () => {
    if (!voidForm.reasonID || voidForm.reasonID <= 0)
      return showNotification({
        title: "Validation",
        message: "Reason required",
        type: "error",
        allowDismiss: false,
      });

    for (const d of salesDelivered!.details || []) {
      if (d.qtyReturned > 0) {
        return showNotification({
          title: "Validation",
          message: "Cannot void a sales delivered with returned quantities",
          type: "error",
          allowDismiss: false,
        });
      }
    }

    try {
      await salesDeliveredAPI.void(salesDelivered!.salesDeliveryID!, voidForm);
      setVoidConfirmation(false);
      showNotification({
        title: "Success",
        message: "Transaction voided",
        type: "success",
      });
      navigate(0);
    } catch (err: any) {
      setVoidConfirmation(false);
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to void sales delivered"}`,
        type: "error",
        allowDismiss: false,
      });
    }
  };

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
            ? "Create Sales Delivered"
            : mode === "edit"
              ? "Edit Sales Delivered"
              : "Sales Delivered Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {!isNew && (
              <TextField
                type="text"
                label="Sales Delivered No."
                value={salesDelivered?.salesDeliveryNo || ""}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Sales Order No"
                  value={salesDelivered?.salesOrderNo || ""}
                  disabled
                />
                <TextField
                  label="Customer"
                  value={salesDelivered?.customerName || ""}
                  disabled
                />
                <TextField
                  label="Location"
                  value={salesDelivered?.locationName || ""}
                  disabled
                />
              </>
            ) : (
              <>
                <Autocomplete
                  options={salesOrders}
                  getOptionLabel={(o: SalesOrder) => o.salesOrderNo || ""}
                  value={selectedDO || null}
                  onChange={(_, v) => {
                    if (!v) return;
                    setForm({
                      ...form,
                      salesOrderID: v.salesOrderID,
                      locationID: v.locationID,
                      customerID: v.customerID,
                      details:
                        v.details!.map((d) => ({
                          productID: d.productID,
                          uomID: d.uomID,
                          qty: 0,
                          pricePerUom: d.pricePerUom,
                        })) || [],
                    });
                  }}
                  renderInput={(p) => (
                    <TextField {...p} label="Sales Order No" />
                  )}
                  disabled={!isNew}
                />

                <TextField
                  label="Customer"
                  value={selectedDO?.customerName || ""}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled
                />

                <TextField
                  label="Location"
                  value={selectedDO?.locationName || ""}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled
                />

                <TextField
                  type="date"
                  label="Delivered Date"
                  value={form.deliveryDate}
                  onChange={(e) =>
                    setForm({ ...form, deliveryDate: e.target.value })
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
            </Stack>

            <>
              {form.details.map((detail, i) => {
                const lookup = productLookup.get(detail.productID);
                const OutstandingQty =
                  (lookup?.qtyOrder ?? 0) - (lookup?.qtyDelivered ?? 0);
                return (
                  <Paper key={i} variant="outlined" sx={{ p: 2 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                      <TextField
                        label="Item"
                        value={lookup?.productName || ""}
                        disabled
                        sx={{ flex: 2 }}
                      />

                      {!isView && (
                        <TextField
                          label="Outstanding Qty"
                          value={`${OutstandingQty < 0 ? 0 : OutstandingQty} ${lookup?.uomName || lookup?.uomName || ""}`}
                          disabled
                          sx={{ flex: 1 }}
                        />
                      )}

                      <TextField
                        label="UoM"
                        value={lookup?.uomName || lookup?.uomReceiptName || ""}
                        disabled
                        sx={{
                          flex: 1,
                          display: "none",
                        }}
                      />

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
                        value={detail.pricePerUom}
                        disabled={true}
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
                                    pricePerUom:
                                      value === "" ? 0 : Number(value),
                                  }
                                : d,
                            ),
                          });
                        }}
                        sx={{
                          // display: detail.productID ? "block" : "none",
                          display: "none",
                          flex: 1,
                        }}
                      />

                      <TextField
                        label="Qty Delivered"
                        type="text"
                        inputMode="numeric"
                        slotProps={{
                          htmlInput: {
                            maxLength: 18,
                          },
                        }}
                        fullWidth
                        value={detail.qty ?? 0}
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

                          const finalValue =
                            value > OutstandingQty ? OutstandingQty : value;

                          setForm({
                            ...form,
                            details: form.details.map((d, idx) =>
                              idx === i
                                ? {
                                    ...d,
                                    qty: finalValue,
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
                    </Stack>
                  </Paper>
                );
              })}
            </>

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
            Save Sales Delivered
          </Button>
        )}

        {isView && (
          <>
            {hasUpdatePermission && (
              <Button
                fullWidth={isMobile}
                variant="contained"
                size="large"
                color="error"
                disabled={salesDelivered?.status === "Void"}
                onClick={() => {
                  setVoidForm({
                    reasonID: 0,
                    description: "",
                  });
                  setVoidConfirmation(true);
                }}
              >
                Void Transaction
              </Button>
            )}
            {hasAddPermission && (
              <Button
                fullWidth={isMobile}
                variant="contained"
                size="large"
                onClick={() => navigate("/sales-delivered/create")}
              >
                Create New Sales Delivered
              </Button>
            )}
          </>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          fullWidth={isMobile}
          onClick={() => navigate("/sales-delivered")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Sales Delivered saved successfully.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpenSuccess(false);
              navigate(`/sales-delivered/${id}`);
            }}
          >
            Stay
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate("/sales-delivered")}
          >
            Go to List
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={voidConfirmation}
        onClose={() => setVoidConfirmation(false)}
      >
        <DialogTitle>Void Transaction</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={2}>
            <Autocomplete
              options={reasons}
              getOptionLabel={(o: Reason) => o.reasonName}
              value={
                reasons.find((r) => r.reasonID === voidForm?.reasonID) || null
              }
              onChange={(_, v) => {
                if (!v) return;
                setVoidForm({
                  ...voidForm,
                  reasonID: v.reasonID!,
                });
              }}
              renderInput={(p) => <TextField {...p} label="Reason" />}
            />
            <TextField
              label="Description"
              value={voidForm.description}
              onChange={(e) =>
                setVoidForm({
                  ...voidForm,
                  description: e.target.value,
                })
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            color="error"
            disabled={!voidForm.reasonID}
            onClick={handleVoid}
          >
            Void
          </Button>
          <Button onClick={() => setVoidConfirmation(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
