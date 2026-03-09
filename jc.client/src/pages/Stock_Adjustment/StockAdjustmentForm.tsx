import { useEffect, useState } from "react";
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
import { locationAPI, reasonAPI, productAPI } from "../../services/master/api";
import { stockAdjustmentAPI } from "../../services/stock/api";

import type { Location, Reason, Product } from "../../types/master";
import type { StockAdjustment, StockAdjustmentForm } from "../../types/stock";

import { showNotification } from "../../utils/notifications";

interface Props {
  mode: "create" | "edit" | "view";
  stockAdjustment?: StockAdjustment;
}

export default function StockAdjustmentForm({ mode, stockAdjustment }: Props) {
  const navigate = useNavigate();
  const isNew = mode === "create";
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [locations, setLocations] = useState<Location[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);
  const adjustmentTypes = ["INCREASE", "DECREASE"] as const;

  const [form, setForm] = useState<StockAdjustmentForm>({
    stockAdjustmentID: undefined,
    stockAdjustmentNo: undefined,
    locationID: 1,
    reasonID: 0,
    description: "",
    details: [],
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (isNew) {
      locationAPI.getAll().then(setLocations);
      reasonAPI.getAll().then(setReasons);
      productAPI.getAll().then(setProducts);
    }
  }, []);

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && stockAdjustment) {
      setForm({
        stockAdjustmentID: stockAdjustment.stockAdjustmentID,
        stockAdjustmentNo: stockAdjustment.stockAdjustmentNo,
        locationID: stockAdjustment.locationID,
        reasonID: stockAdjustment.reasonID,
        description: stockAdjustment.description,
        details:
          stockAdjustment.details?.map((d) => ({
            productID: d.productID,
            adjustmentType: d.qtyBase > 0 ? "INCREASE" : "DECREASE",
            qtyBase: Math.abs(d.qtyBase),
          })) || [],
      });
    }
  }, [mode, stockAdjustment]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.locationID <= 0)
      return showNotification({
        title: "Validation",
        message: "Location required",
        type: "error",
        allowDismiss: false,
      });

    if (form.reasonID <= 0)
      return showNotification({
        title: "Validation",
        message: "Reason required",
        type: "error",
        allowDismiss: false,
      });

    let cleandetail = form.details
      .map((d) => ({
        ...d,
        qtyBase: Number(d.qtyBase),
      }))
      .filter((u) => u.productID > 0 && Number(u.qtyBase) > 0);

    if (cleandetail.length === 0) {
      return showNotification({
        title: "Validation",
        message:
          "At least one product with quantity greater than 0 is required",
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
        response = await stockAdjustmentAPI.create(payload);
        navigate(`/stock-adjustments/${response!.stockAdjustmentID!}`);
      } else {
        await stockAdjustmentAPI.update(
          stockAdjustment!.stockAdjustmentID!,
          payload,
        );
        navigate(`/stock-adjustments/${stockAdjustment!.stockAdjustmentID!}`);
      }
      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to save stock adjustment"}`,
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
          adjustmentType: "INCREASE",
          qtyBase: 1,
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
            ? "Create Stock Adjustment"
            : mode === "edit"
              ? "Edit Stock Adjustment"
              : "Stock Adjustment Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {!isNew && (
              <TextField
                type="text"
                label="Stock Adjustment No."
                value={stockAdjustment?.stockAdjustmentNo}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Location"
                  value={stockAdjustment?.locationName || "-"}
                  disabled
                />
                <TextField
                  label="Reason"
                  value={stockAdjustment?.reasonName || "-"}
                  disabled
                />
                <TextField
                  label="Description"
                  value={stockAdjustment?.description || "-"}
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
                  options={reasons}
                  getOptionLabel={(o: Reason) => o.reasonName}
                  value={
                    reasons.find((r) => r.reasonID === form?.reasonID) || null
                  }
                  onChange={(_, v) => {
                    if (!v) return;
                    setForm({
                      ...form,
                      reasonID: v.reasonID!,
                    });
                  }}
                  renderInput={(p) => <TextField {...p} label="Reason" />}
                  disabled={isView}
                />

                <TextField
                  type="text"
                  label="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  disabled={isView}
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
                          value={
                            stockAdjustment?.details?.[i]?.productName || "-"
                          }
                          disabled
                        />
                        <TextField
                          label="Type"
                          value={
                            stockAdjustment?.details?.[i]?.qtyBase != null
                              ? stockAdjustment.details[i].qtyBase > 0
                                ? "INCREASE"
                                : "DECREASE"
                              : "-"
                          }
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
                          disabled={isView}
                          sx={{ flex: 3 }}
                        />

                        <Autocomplete
                          options={adjustmentTypes}
                          getOptionLabel={(o: string) => o}
                          value={form?.details[i]?.adjustmentType || null}
                          onChange={(_, v) => {
                            if (!v) return;
                            setForm({
                              ...form,
                              details: form.details.map((d, idx) =>
                                idx === i
                                  ? {
                                      ...d,
                                      adjustmentType: v,
                                    }
                                  : d,
                              ),
                            });
                          }}
                          renderInput={(p) => <TextField {...p} label="Type" />}
                          fullWidth
                          disabled={isView}
                          sx={{ flex: 2 }}
                        />
                      </>
                    )}

                    <TextField
                      label="Qty Adjustment"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={detail.qtyBase}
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
                                  qtyBase: value,
                                }
                              : d,
                          ),
                        });
                      }}
                      sx={{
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
          </Stack>
        </Paper>

        {isNew && (
          <Button
            fullWidth={isMobile}
            variant="contained"
            size="large"
            onClick={handleSubmit}
          >
            Save Stock Adjustment
          </Button>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          fullWidth={isMobile}
          onClick={() => navigate("/stock-adjustments")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Stock Adjustment saved successfully.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSuccess(false)}>Stay</Button>
          <Button
            variant="contained"
            onClick={() => navigate("/stock-adjustments")}
          >
            Go to List
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
