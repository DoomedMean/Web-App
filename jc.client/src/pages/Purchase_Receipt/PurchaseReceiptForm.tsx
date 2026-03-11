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

import { locationAPI, reasonAPI } from "../../services/master/api";
import {
  purchaseOrderAPI,
  purchaseReceiptAPI,
} from "../../services/purchase/api";
import { usePermissions } from "../../hooks/usePermissions";

import type { Location, Reason } from "../../types/master";
import type {
  PurchaseOrder,
  PurchaseReceipt,
  PurchaseReceiptForm,
} from "../../types/purchase";

import { showNotification } from "../../utils/notifications";

interface Props {
  mode: "create" | "edit" | "view";
  purchaseReceipt?: PurchaseReceipt;
}

export default function PurchaseReceiptForm({ mode, purchaseReceipt }: Props) {
  const navigate = useNavigate();
  const isNew = mode === "create";
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { canAdd, canUpdate } = usePermissions();
  const hasAddPermission = canAdd("PurchaseReceipt");
  const hasUpdatePermission = canUpdate("PurchaseReceipt");

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [reasons, setReason] = useState<Reason[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [id, setId] = useState<number | null>(null);
  const [voidConfirmation, setVoidConfirmation] = useState(false);
  const [voidForm, setVoidForm] = useState({
    reasonID: 0,
    description: "",
  });
  const [form, setForm] = useState<PurchaseReceiptForm>({
    purchaseReceiptID: undefined,
    purchaseReceiptNo: undefined,
    purchaseOrderID: 0,
    supplierID: 0,
    locationID: 1,
    receiptDate: new Date().toISOString().split("T")[0],
    deliveryOrderNo: "",
    status: "Approve",
    details: [],
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (isNew) {
      purchaseOrderAPI.getAvailablesPOs().then(setPurchaseOrders);
      locationAPI.getAll().then(setLocations);
    }
  }, []);

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && purchaseReceipt) {
      reasonAPI.getAll().then(setReason);
      setForm({
        purchaseReceiptID: purchaseReceipt.purchaseReceiptID,
        purchaseReceiptNo: purchaseReceipt.purchaseReceiptNo,
        purchaseOrderID: purchaseReceipt.purchaseOrderID,
        supplierID: purchaseReceipt.supplierID,
        locationID: purchaseReceipt.locationID,
        receiptDate: purchaseReceipt.receiptDate,
        deliveryOrderNo: purchaseReceipt.deliveryOrderNo || "",
        status: purchaseReceipt.status,
        details:
          purchaseReceipt.details?.map((d) => ({
            productID: d.productID,
            uomReceiptID: d.uomReceiptID,
            qtyReceipt: d.qtyReceipt,
            qtyRejected: d.qtyRejected,
            pricePerUom: d.pricePerUom,
          })) || [],
      });
    }
  }, [mode, purchaseReceipt]);

  /* ================= LOOKUP ================= */

  const selectedPO = useMemo(
    () =>
      purchaseOrders.find((p) => p.purchaseOrderID === form.purchaseOrderID),
    [purchaseOrders, form.purchaseOrderID],
  );

  const productLookup = useMemo(() => {
    const map = new Map<number, any>();

    selectedPO?.details?.forEach((d) => {
      map.set(d.productID, d);
    });

    purchaseReceipt?.details?.forEach((d) => {
      map.set(d.productID, d);
    });

    return map;
  }, [purchaseOrders, purchaseReceipt, form.details]);

  /* ================= CALCULATION ================= */

  const totalAmount = useMemo(() => {
    return form?.details?.reduce(
      (sum, i) =>
        sum + (i.qtyReceipt - i.qtyRejected || 0) * (i.pricePerUom || 0),
      0,
    );
  }, [form?.details]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.purchaseOrderID <= 0)
      return showNotification({
        title: "Validation",
        message: "Purchase Order required",
        type: "error",
        allowDismiss: false,
      });

    if (form.locationID <= 0)
      return showNotification({
        title: "Validation",
        message: "Location required",
        type: "error",
        allowDismiss: false,
      });

    let cleandetail = form.details.filter(
      (u) => u.productID > 0 && (u.qtyReceipt > 0 || u.qtyRejected > 0),
    );

    if (cleandetail.length === 0)
      return showNotification({
        title: "Validation",
        message: "At least one product with Qty Receipt is required",
        type: "error",
        allowDismiss: false,
      });

    for (const d of cleandetail) {
      const lookup = productLookup.get(d.productID);
      const OutstandingQty =
        (lookup?.qtyOrdered ?? 0) - (lookup?.qtyReceipt ?? 0);
      if (d.qtyReceipt + d.qtyRejected > OutstandingQty)
        return showNotification({
          title: "Validation",
          message:
            "Total of Qty Receipt and Qty Rejected cannot be more than Outstanding Qty",
          type: "error",
          allowDismiss: false,
        });
    }

    const payload = {
      ...form,
      details: cleandetail,
    };

    try {
      let response;
      if (mode === "create") {
        response = await purchaseReceiptAPI.create(payload);
        setId(response!.purchaseReceiptID!);
      } else {
        response = await purchaseReceiptAPI.update(
          purchaseReceipt!.purchaseReceiptID!,
          payload,
        );
        setId(purchaseReceipt!.purchaseReceiptID!);
      }
      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to save purchase receipt"}`,
        type: "error",
        allowDismiss: false,
      });
    }
  };

  const handleVoid = async () => {
    if (!voidForm.reasonID || voidForm.reasonID <= 0)
      return showNotification({
        title: "Validation",
        message: "Reason is required",
        type: "error",
        allowDismiss: false,
      });

    for (const d of purchaseReceipt!.details || []) {
      if (d.qtyReturned > 0) {
        return showNotification({
          title: "Validation",
          message: "Cannot void a purchase receipt with returned quantities",
          type: "error",
          allowDismiss: false,
        });
      }
    }

    try {
      await purchaseReceiptAPI.void(
        purchaseReceipt!.purchaseReceiptID!,
        voidForm,
      );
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
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to void purchase receipt"}`,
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
            ? "Create Purchase Receipt"
            : mode === "edit"
              ? "Edit Purchase Receipt"
              : "Purchase Receipt Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {!isNew && (
              <TextField
                type="text"
                label="Purchase Receipt No."
                value={purchaseReceipt?.purchaseReceiptNo}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Purchase Order No"
                  value={purchaseReceipt?.purchaseOrderNo}
                  disabled
                />
                <TextField
                  label="Supplier"
                  value={purchaseReceipt?.supplierName}
                  disabled
                />
                <TextField
                  label="Location"
                  value={purchaseReceipt?.locationName}
                  disabled
                />
                <TextField
                  label="Delivery Order No."
                  value={purchaseReceipt?.deliveryOrderNo || "-"}
                  disabled
                />
              </>
            ) : (
              <>
                <Autocomplete
                  options={purchaseOrders}
                  getOptionLabel={(o: PurchaseOrder) => o.purchaseOrderNo}
                  value={selectedPO || null}
                  onChange={(_, v) => {
                    if (!v) return;
                    setForm({
                      ...form,
                      purchaseOrderID: v.purchaseOrderID!,
                      supplierID: v.supplierID,
                      details:
                        v.details!.map((d) => ({
                          productID: d.productID,
                          uomReceiptID: d.uomOrderID,
                          qtyReceipt: 0,
                          qtyRejected: 0,
                          pricePerUom: d.pricePerUom,
                        })) || [],
                    });
                  }}
                  renderInput={(p) => (
                    <TextField {...p} label="Purchase Order No" />
                  )}
                  disabled={!isNew}
                />

                <TextField
                  label="Supplier"
                  value={selectedPO?.supplierName || ""}
                  disabled
                />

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

                <TextField
                  type="date"
                  label="Receipt Date"
                  value={form.receiptDate}
                  onChange={(e) =>
                    setForm({ ...form, receiptDate: e.target.value })
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isNew}
                />

                <TextField
                  type="text"
                  label="Delivery Order No."
                  value={form.deliveryOrderNo}
                  onChange={(e) =>
                    setForm({ ...form, deliveryOrderNo: e.target.value })
                  }
                  disabled={!isNew}
                />
              </>
            )}
          </Stack>
        </Paper>

        {/* ITEMS */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>
              Items
            </Typography>

            {form.details.map((detail, i) => {
              const lookup = productLookup.get(detail.productID);
              const OutstandingQty =
                (lookup?.qtyOrdered ?? 0) - (lookup?.qtyReceipt ?? 0);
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
                        value={`${OutstandingQty < 0 ? 0 : OutstandingQty} ${lookup?.uomOrderName || lookup?.uomReceiptName || ""}`}
                        disabled
                        sx={{ flex: 1 }}
                      />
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
                                  pricePerUom: value === "" ? 0 : Number(value),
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
                      label="Qty Received"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={detail.qtyReceipt}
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
                                  qtyReceipt: finalValue,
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
                      label="Qty Rejected"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={detail.qtyRejected}
                      disabled={true}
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
                                  qtyRejected: finalValue,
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
            Save Purchase Receipt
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
                disabled={purchaseReceipt?.status === "Void"}
                onClick={() => {
                  setVoidForm({
                    ...voidForm,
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
                onClick={() => navigate("/purchase-receipts/create")}
              >
                Create New Purchase Receipt
              </Button>
            )}
          </>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          fullWidth={isMobile}
          onClick={() => navigate("/purchase-receipts")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Purchase Receipt saved successfully.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpenSuccess(false);
              navigate(`/purchase-receipts/${id}`);
            }}
          >
            Stay
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate("/purchase-receipts")}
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
