import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Stack,
  Paper,
  TextField,
  Autocomplete,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Container,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import { categoryAPI, uomAPI, productAPI } from "../../../services/master/api";
import type { Category, Product, UoM } from "../../../types/master";
import { showNotification } from "../../../utils/notifications";

interface ProductUoMForm {
  uomID: number;
  conversionFactor: string;
  purchase_price: string;
  selling_price: string;
}

interface Props {
  mode: "create" | "edit" | "view";
  product?: Product;
}

export default function ProductForm({ mode, product }: Props) {
  const { canUpdate } = usePermissions();
  const hasUpdatePermission = canUpdate("MasterData");
  const navigate = useNavigate();
  const isView = mode === "view";
  const [categories, setCategories] = useState<Category[]>([]);
  const [uoms, setUoms] = useState<UoM[]>([]);
  const [uomList, setUomList] = useState<ProductUoMForm[]>([]);
  const [openSuccessDialog, setOpenSuccessDialog] = useState(false);

  const [form, setForm] = useState({
    productCode: "",
    productName: "",
    categoryID: -1,
    baseUomID: -1,
    purchasePrice: "",
    sellingPrice: "",
    description: "",
    isActive: true,
  });

  useEffect(() => {
    categoryAPI.getAll().then(setCategories);
    uomAPI.getAll().then(setUoms);

    if ((mode === "edit" || mode === "view") && product) {
      setForm({
        productCode: product.productCode,
        productName: product.productName,
        categoryID: product.categoryID,
        baseUomID: product.baseUomID,
        purchasePrice:
          product.productUoMs
            ?.find((u: any) => u.uomID === product.baseUomID)
            ?.purchase_price?.toString() || "",
        sellingPrice:
          product.productUoMs
            ?.find((u: any) => u.uomID === product.baseUomID)
            ?.selling_price?.toString() || "",
        description: product.description || "",
        isActive: product.isActive,
      });

      // mapping ProductUoMs from backend
      const mappedUoms: ProductUoMForm[] =
        product.productUoMs
          ?.filter((u: any) => u.uomID !== product.baseUomID)
          .map((u: any) => ({
            uomID: u.uomID,
            conversionFactor: u.conversionFactor?.toString() || "",
            purchase_price: u.purchase_price?.toString() || "",
            selling_price: u.selling_price?.toString() || "",
          })) || [];

      setUomList(mappedUoms);
    }
  }, [mode, product]);

  const addUOM = () =>
    setUomList((p) => [
      ...p,
      {
        uomID: -1,
        conversionFactor: "",
        purchase_price: "",
        selling_price: "",
      },
    ]);

  const removeUOM = (i: number) =>
    setUomList((p) => p.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    if (form.baseUomID <= 0) {
      showNotification({
        title: "Validation",
        message: "Base UOM must be selected",
        type: "error",
        allowDismiss: false,
      });
      return;
    }

    let cleanedUoms = uomList
      .filter((u) => u.uomID > 0)
      .map((u) => ({
        uomID: u.uomID,
        conversionFactor: Number(u.conversionFactor),
        purchase_price: Number(u.purchase_price),
        selling_price: Number(u.selling_price),
      }))
      .filter(
        (u) =>
          u.conversionFactor > 0 &&
          u.purchase_price >= 0 &&
          u.selling_price >= 0,
      );

    let finalUoms = [...cleanedUoms];

    const baseExists = finalUoms.some((u) => u.uomID === form.baseUomID);

    if (!baseExists) {
      finalUoms.unshift({
        uomID: form.baseUomID,
        conversionFactor: 1,
        purchase_price: Number(form.purchasePrice) || 0,
        selling_price: Number(form.sellingPrice) || 0,
      });
    }

    if (finalUoms.length === 0) {
      showNotification({
        title: "Validation",
        message: "At least 1 UOM required",
        type: "error",
        allowDismiss: false,
      });
      return;
    }

    const payload = {
      ...form,
      productUoMs: finalUoms,
    };

    try {
      if (mode === "create") {
        await productAPI.create(payload);
      } else {
        if (!product) return;
        await productAPI.update(product.productID, payload);
      }
      setOpenSuccessDialog(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.message || "Failed to save product"}`,
        type: "error",
        allowDismiss: false,
      });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Stack spacing={3}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <TextField
              label="Product Code"
              value={form.productCode}
              onChange={(e) =>
                setForm({ ...form, productCode: e.target.value })
              }
              disabled={isView}
            />

            <TextField
              label="Product Name"
              value={form.productName}
              onChange={(e) =>
                setForm({ ...form, productName: e.target.value })
              }
              disabled={isView}
            />

            <Autocomplete
              options={categories}
              value={
                categories.find((c) => c.categoryID === form.categoryID) || null
              }
              getOptionLabel={(o) => o.categoryName}
              onChange={(_, v) =>
                setForm({ ...form, categoryID: v?.categoryID || 0 })
              }
              renderInput={(p) => <TextField {...p} label="Category" />}
              disabled={isView}
            />

            <Autocomplete
              options={uoms}
              value={uoms.find((u) => u.uomID === form.baseUomID) || null}
              getOptionLabel={(o) => o.uomName}
              onChange={(_, v) =>
                setForm({ ...form, baseUomID: v?.uomID || 0 })
              }
              renderInput={(p) => <TextField {...p} label="Base UOM" />}
              disabled={isView}
            />

            <TextField
              label="Purchase Price"
              type="text"
              inputMode="numeric"
              slotProps={{
                htmlInput: {
                  maxLength: 18,
                },
              }}
              value={form.purchasePrice}
              onChange={(e) => {
                const value = e.target.value.replace(/[^\d.]/g, "");
                setForm({ ...form, purchasePrice: value });
              }}
              onKeyDown={(e) => {
                if (["e", "E", "+", "-", ","].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              disabled={isView}
            />

            <TextField
              label="Selling Price"
              type="text"
              inputMode="numeric"
              slotProps={{
                htmlInput: {
                  maxLength: 18,
                },
              }}
              value={form.sellingPrice}
              onChange={(e) => {
                const value = e.target.value.replace(/[^\d.]/g, "");
                setForm({ ...form, sellingPrice: value });
              }}
              onKeyDown={(e) => {
                if (["e", "E", "+", "-", ","].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              disabled={isView}
            />
          </Stack>
        </Paper>

        {/* UOM SECTION */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h6">UOM & Pricing</Typography>

            {uomList.map((u, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 2 }}>
                <Stack spacing={2}>
                  <Autocomplete
                    options={uoms}
                    value={uoms.find((x) => x.uomID === u.uomID) || null}
                    getOptionLabel={(o) => o.uomName}
                    onChange={(_, v) =>
                      setUomList((p) =>
                        p.map((x, idx) =>
                          idx === i ? { ...x, uomID: v?.uomID || 0 } : x,
                        ),
                      )
                    }
                    renderInput={(p) => <TextField {...p} label="UOM" />}
                    disabled={isView}
                  />

                  <TextField
                    label="Conversion Factor"
                    type="text"
                    inputMode="numeric"
                    slotProps={{
                      htmlInput: {
                        maxLength: 18,
                      },
                    }}
                    value={u.conversionFactor}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d.]/g, "");
                      setUomList((p) =>
                        p.map((x, idx) =>
                          idx === i ? { ...x, conversionFactor: value } : x,
                        ),
                      );
                    }}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-", ","].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    disabled={isView}
                  />

                  <TextField
                    label="Purchase Price"
                    type="text"
                    inputMode="numeric"
                    slotProps={{
                      htmlInput: {
                        maxLength: 18,
                      },
                    }}
                    value={u.purchase_price}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d.]/g, "");
                      setUomList((p) =>
                        p.map((x, idx) =>
                          idx === i ? { ...x, purchase_price: value } : x,
                        ),
                      );
                    }}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-", ","].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    disabled={isView}
                  />

                  <TextField
                    label="Selling Price"
                    type="text"
                    inputMode="numeric"
                    slotProps={{
                      htmlInput: {
                        maxLength: 18,
                      },
                    }}
                    value={u.selling_price}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d.]/g, "");
                      setUomList((p) =>
                        p.map((x, idx) =>
                          idx === i ? { ...x, selling_price: value } : x,
                        ),
                      );
                    }}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-", ","].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    disabled={isView}
                  />

                  {!isView && (
                    <Button
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => removeUOM(i)}
                    >
                      Remove
                    </Button>
                  )}
                </Stack>
              </Paper>
            ))}

            {!isView && (
              <Button startIcon={<Add />} onClick={addUOM}>
                Add UOM
              </Button>
            )}
          </Stack>
        </Paper>

        {!isView && (
          <Button variant="contained" size="large" onClick={handleSubmit}>
            {mode === "create" ? "Create Product" : "Update Product"}
          </Button>
        )}

        {isView && hasUpdatePermission && product && (
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate(`/products/edit/${product.productID}`)}
          >
            Edit Product
          </Button>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          onClick={() => navigate("/products")}
        >
          Back to List
        </Button>
      </Stack>
      <Dialog
        open={openSuccessDialog}
        onClose={() => setOpenSuccessDialog(false)}
      >
        <DialogTitle>Success</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Product saved successfully. Do you want to go back to Product List?
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenSuccessDialog(false)} color="primary">
            Stay Here
          </Button>

          <Button
            onClick={() => navigate("/products")}
            variant="contained"
            color="primary"
          >
            Go to List
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
