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

import {
  locationAPI,
  returnTypeAPI,
  reasonAPI,
} from "../../services/master/api";
import {
  purchaseReceiptAPI,
  purchaseReturnAPI,
} from "../../services/purchase/api";
import { usePermissions } from "../../hooks/usePermissions";
import type { Location, Reason, ReturnType } from "../../types/master";
import type {
  PurchaseReceipt,
  PurchaseReturn,
  PurchaseReturnForm,
} from "../../types/purchase";

import { showNotification } from "../../utils/notifications";

interface Props {
  mode: "create" | "edit" | "view";
  purchaseReturn?: PurchaseReturn;
}

export default function PurchaseReturnForm({ mode, purchaseReturn }: Props) {
  const navigate = useNavigate();
  const isNew = mode === "create";
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { canAdd, canUpdate } = usePermissions();
  const hasAddPermission = canAdd("PurchaseReturn");
  const hasUpdatePermission = canUpdate("PurchaseReturn");

  const [purchaseReceipts, setPurchaseReceipts] = useState<PurchaseReceipt[]>(
    [],
  );
  const [locations, setLocations] = useState<Location[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [returnTypes, setReturnTypes] = useState<ReturnType[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [id, setId] = useState<number | null>(null);
  const [voidConfirmation, setVoidConfirmation] = useState(false);
  const [voidForm, setVoidForm] = useState({
    reasonID: 0,
    description: "",
  });
  const [form, setForm] = useState<PurchaseReturnForm>({
    purchaseReturnID: undefined,
    purchaseReturnNo: undefined,
    purchaseReceiptID: 0,
    supplierID: 0,
    locationID: 1,
    returnDate: new Date().toISOString().split("T")[0],
    status: "Approve",
    details: [],
    taxAmount: 0,
    taxAmountInPercent: 0,
    shippingCost: 0,
    otherCost: 0,
    description: "",
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    reasonAPI.getAll().then(setReasons);
    if (isNew) {
      purchaseReceiptAPI.getAvailablesGRNs().then(setPurchaseReceipts);
      locationAPI.getAll().then(setLocations);
      returnTypeAPI.getAll().then(setReturnTypes);
    }
  }, []);

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && purchaseReturn) {
      setForm({
        purchaseReturnID: purchaseReturn.purchaseReturnID,
        purchaseReturnNo: purchaseReturn.purchaseReturnNo,
        purchaseReceiptID: purchaseReturn.purchaseReceiptID,
        supplierID: purchaseReturn.supplierID,
        locationID: purchaseReturn.locationID,
        returnDate: purchaseReturn.returnDate,
        status: purchaseReturn.status,
        description: purchaseReturn.description || null,
        taxAmount: purchaseReturn.taxAmount,
        taxAmountInPercent: purchaseReturn.taxAmountInPercent,
        shippingCost: purchaseReturn.shippingCost,
        details:
          purchaseReturn.details?.map((d) => ({
            productID: d.productID,
            uomReturnID: d.uomReturnID,
            qtyReturn: d.qtyReturn,
            pricePerUom: d.pricePerUom,
            returnTypeID: d.returnTypeID,
            reasonID: d.reasonID,
          })) || [],
      });
    }
  }, [mode, purchaseReturn]);

  /* ================= LOOKUP ================= */

  const selectedGRN = useMemo(
    () =>
      purchaseReceipts.find(
        (p) => p.purchaseReceiptID === form.purchaseReceiptID,
      ),
    [purchaseReceipts, form.purchaseReceiptID],
  );

  const productLookup = useMemo(() => {
    const map = new Map<number, any>();

    purchaseReceipts.forEach((po) => {
      po.details?.forEach((d) => {
        map.set(d.productID, d);
      });
    });

    purchaseReturn?.details?.forEach((d) => {
      map.set(d.productID, d);
    });

    return map;
  }, [purchaseReceipts, purchaseReturn]);

  /* ================= CALCULATION ================= */

  const totalAmount = useMemo(() => {
    return form?.details?.reduce(
      (sum, i) =>
        sum +
        (i.qtyReturn || 0) * (i.pricePerUom || 0) +
        (form.shippingCost || 0) +
        (form.taxAmount || 0),
      0,
    );
  }, [form?.details, form.shippingCost, form.taxAmount]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.purchaseReceiptID <= 0)
      return showNotification({
        title: "Validation",
        message: "Purchase Receipt required",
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

    for (const detail of form.details) {
      if (detail.productID > 0 && detail.qtyReturn > 0) {
        if (detail.reasonID === undefined || detail.reasonID === null) {
          return showNotification({
            title: "Validation",
            message: "Reason required",
            type: "error",
            allowDismiss: false,
          });
        }
        if (detail.returnTypeID === undefined || detail.returnTypeID === null) {
          return showNotification({
            title: "Validation",
            message: "Return Type required",
            type: "error",
            allowDismiss: false,
          });
        }
      }
    }

    let cleandetail = form.details.filter(
      (u) => u.productID > 0 && u.qtyReturn > 0,
    );

    if (cleandetail.length === 0) {
      return showNotification({
        title: "Validation",
        message: "At least 1 item with qty return > 0 is required",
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
        response = await purchaseReturnAPI.create(payload);
        setId(response!.purchaseReturnID!);
      } else {
        response = await purchaseReturnAPI.update(
          purchaseReturn!.purchaseReturnID!,
          payload,
        );
        setId(response!.purchaseReturnID!);
      }

      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to save purchase return"}`,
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

    try {
      await purchaseReturnAPI.void(purchaseReturn!.purchaseReturnID!, voidForm);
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
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to void purchase return"}`,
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
            ? "Create Purchase Return"
            : mode === "edit"
              ? "Edit Purchase Return"
              : "Purchase Return Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {!isNew && (
              <TextField
                type="text"
                label="Purchase Return No."
                value={purchaseReturn?.purchaseReturnNo}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Purchase Return No."
                  value={purchaseReturn?.purchaseReturnNo}
                  disabled
                />
                <TextField
                  label="Supplier"
                  value={purchaseReturn?.supplierName}
                  disabled
                />
                <TextField
                  label="Location"
                  value={purchaseReturn?.locationName}
                  disabled
                />
              </>
            ) : (
              <>
                <Autocomplete
                  options={purchaseReceipts}
                  getOptionLabel={(o: PurchaseReceipt) =>
                    o.purchaseReceiptNo || ""
                  }
                  value={selectedGRN || null}
                  onChange={(_, v) => {
                    if (!v) return;
                    setForm({
                      ...form,
                      purchaseReceiptID: v.purchaseReceiptID!,
                      supplierID: v.supplierID,
                      details:
                        v.details!.map((d) => ({
                          productID: d.productID,
                          uomReturnID: d.uomReceiptID,
                          qtyReturn: 0,
                          pricePerUom: d.pricePerUom,
                          returnTypeID: 0,
                        })) || [],
                    });
                  }}
                  renderInput={(p) => (
                    <TextField {...p} label="Purchase Receipt No" />
                  )}
                  disabled={!isNew}
                />

                <TextField
                  label="Supplier"
                  value={selectedGRN?.supplierName || ""}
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
                  label="Return Date"
                  value={form.returnDate}
                  onChange={(e) =>
                    setForm({ ...form, returnDate: e.target.value })
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                  disabled={!isNew}
                />

                <TextField
                  label="Tax Amount"
                  type="text"
                  inputMode="numeric"
                  slotProps={{
                    htmlInput: {
                      maxLength: 18,
                    },
                  }}
                  fullWidth
                  value={form.taxAmount}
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
                      taxAmount: value === "" ? 0 : Number(value),
                    });
                  }}
                />

                <TextField
                  label="Shipping Cost"
                  type="text"
                  inputMode="numeric"
                  slotProps={{
                    htmlInput: {
                      maxLength: 18,
                    },
                  }}
                  fullWidth
                  value={form.shippingCost}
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
                      shippingCost: value === "" ? 0 : Number(value),
                    });
                  }}
                />

                <TextField
                  label="Other Cost"
                  type="text"
                  inputMode="numeric"
                  slotProps={{
                    htmlInput: {
                      maxLength: 18,
                    },
                  }}
                  fullWidth
                  value={form.otherCost}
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
                      otherCost: value === "" ? 0 : Number(value),
                    });
                  }}
                />
                <TextField
                  type="text"
                  label="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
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
            <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>
              Items
            </Typography>

            {form.details.map((detail, i) => {
              const lookup = productLookup.get(detail.productID);
              const QtyReceipt = lookup?.qtyReceipt ?? 0;
              return (
                <Paper key={i} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      label="Item"
                      value={lookup?.productName || ""}
                      disabled
                      sx={{ flex: 3 }}
                    />

                    <Autocomplete
                      options={reasons}
                      getOptionLabel={(o: Reason) => o.reasonName || ""}
                      value={
                        reasons.find((r) => r.reasonID === detail.reasonID) ||
                        null
                      }
                      onChange={(_, v) => {
                        if (!v) return;
                        setForm({
                          ...form,
                          details: form.details.map((d, idx) =>
                            idx === i ? { ...d, reasonID: v.reasonID! } : d,
                          ),
                        });
                      }}
                      renderInput={(p) => <TextField {...p} label="Reason" />}
                      disabled={!isNew}
                      sx={{ flex: 2 }}
                    />

                    <Autocomplete
                      options={returnTypes}
                      getOptionLabel={(o: ReturnType) => o.returnTypeName || ""}
                      value={
                        returnTypes.find(
                          (r) => r.returnTypeID === detail.returnTypeID,
                        ) || null
                      }
                      onChange={(_, v) => {
                        if (!v) return;
                        setForm({
                          ...form,
                          details: form.details.map((d, idx) =>
                            idx === i
                              ? { ...d, returnTypeID: v.returnTypeID! }
                              : d,
                          ),
                        });
                      }}
                      renderInput={(p) => (
                        <TextField {...p} label="Return Type" />
                      )}
                      disabled={!isNew}
                      sx={{ flex: 2 }}
                    />

                    {!isView && (
                      <TextField
                        label="Receipt Qty"
                        value={`${QtyReceipt} ${lookup?.uomReceiptName || ""}`}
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
                        display: detail.productID ? "block" : "none",
                        flex: 1,
                      }}
                    />

                    <TextField
                      label="Qty"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={detail.qtyReturn}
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
                          value > QtyReceipt ? QtyReceipt : value;

                        setForm({
                          ...form,
                          details: form.details.map((d, idx) =>
                            idx === i
                              ? {
                                  ...d,
                                  qtyReturn: finalValue,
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
            Save Purchase Return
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
                disabled={purchaseReturn?.status === "Void"}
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
                onClick={() => navigate("/purchase-returns/create")}
              >
                Create New Purchase Return
              </Button>
            )}
          </>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          fullWidth={isMobile}
          onClick={() => navigate("/purchase-returns")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Purchase Return saved successfully.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpenSuccess(false);
              navigate(`/purchase-returns/${id}`);
            }}
          >
            Stay
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate("/purchase-returns")}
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
