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
import { locationAPI, productAPI } from "../../services/master/api";
import { stockOpnameAPI } from "../../services/stock/api";

import type { Location, Product } from "../../types/master";
import type { StockOpname, StockOpnameForm } from "../../types/stock";

import { showNotification } from "../../utils/notifications";

interface Props {
  mode: "create" | "edit" | "view";
  stockOpname?: StockOpname;
}

export default function StockOpnameForm({ mode, stockOpname }: Props) {
  const navigate = useNavigate();
  const isNew = mode === "create";
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [locations, setLocations] = useState<Location[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);

  const [form, setForm] = useState<StockOpnameForm>({
    stockOpnameID: undefined,
    stockOpnameNo: undefined,
    locationID: 1,
    description: "",
    details: [],
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (isNew) {
      locationAPI.getAll().then(setLocations);
      productAPI.getAll().then(setProducts);
    }
  }, []);

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && stockOpname) {
      setForm({
        stockOpnameID: stockOpname.stockOpnameID,
        stockOpnameNo: stockOpname.stockOpnameNo,
        locationID: stockOpname.locationID,
        description: stockOpname.description,
        details:
          stockOpname.details?.map((d) => ({
            productID: d.productID,
            qtyBase: Math.abs(d.qtyBase),
          })) || [],
      });
    }
  }, [mode, stockOpname]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.locationID <= 0)
      return showNotification({
        title: "Validation",
        message: "Location required",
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
        response = await stockOpnameAPI.create(payload);
        navigate(`/stock-opnames/${response!.stockOpnameID!}`);
      } else {
        await stockOpnameAPI.update(stockOpname!.stockOpnameID!, payload);
        navigate(`/stock-opnames/${stockOpname!.stockOpnameID!}`);
      }
      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to save stock opname"}`,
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
            ? "Create Stock Opname"
            : mode === "edit"
              ? "Edit Stock Opname"
              : "Stock Opname Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {!isNew && (
              <TextField
                type="text"
                label="Stock Opname No."
                value={stockOpname?.stockOpnameNo || "-"}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Location"
                  value={stockOpname?.locationName || "-"}
                  disabled
                />
                <TextField
                  label="Description"
                  value={stockOpname?.description || "-"}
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
                          value={stockOpname?.details?.[i]?.productName || "-"}
                          disabled
                        />
                        <TextField
                          label="Type"
                          value={
                            stockOpname?.details?.[i]?.qtyBase != null
                              ? stockOpname.details[i].qtyBase > 0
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
                      </>
                    )}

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
            Save Stock Opname
          </Button>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          fullWidth={isMobile}
          onClick={() => navigate("/stock-opnames")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Stock Opname saved successfully.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSuccess(false)}>Stay</Button>
          <Button
            variant="contained"
            onClick={() => navigate("/stock-opnames")}
          >
            Go to List
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
