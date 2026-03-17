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
  Box,
  IconButton,
} from "@mui/material";
import {
  Add,
  Delete,
  Close,
  CloudUpload,
  Star,
  StarBorder,
} from "@mui/icons-material";
import { categoryAPI, uomAPI, productAPI } from "../../../services/master/api";
import type {
  Category,
  Product,
  UoM,
  ProductImage,
} from "../../../types/master";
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

  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [removedImageIDs, setRemovedImageIDs] = useState<number[]>([]);
  const [primaryImage, setPrimaryImage] = useState<
    | { type: "existing"; imageID: number }
    | { type: "new"; index: number }
    | null
  >(null);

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
      setExistingImages(product.productImages || []);

      const primaryImg = product.productImages?.find((img) => img.isPrimary);
      if (primaryImg) {
        setPrimaryImage({ type: "existing", imageID: primaryImg.imageID });
      }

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

  useEffect(() => {
    const urls = imageFiles.map((f) => URL.createObjectURL(f));
    setImagePreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [imageFiles]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles: File[] = [];
    const oversized: string[] = [];
    files.forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        oversized.push(file.name);
      } else {
        validFiles.push(file);
      }
    });
    if (oversized.length > 0) {
      showNotification({
        title: "File Too Large",
        message: `File berikut melebihi 2 MB: ${oversized.join(", ")}`,
        type: "error",
        allowDismiss: true,
      });
    }
    if (validFiles.length > 0) {
      setImageFiles((prev) => {
        const newFiles = [...prev, ...validFiles];
        // Set first uploaded image as primary if no primary is set yet
        if (!primaryImage && newFiles.length === validFiles.length) {
          setPrimaryImage({ type: "new", index: 0 });
        }
        return newFiles;
      });
    }
    e.target.value = "";
  };

  const removeNewImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    // If removed image was primary, clear primary selection
    if (primaryImage?.type === "new" && primaryImage.index === index) {
      setPrimaryImage(null);
    } else if (primaryImage?.type === "new" && primaryImage.index > index) {
      // Adjust index if primary is after removed image
      setPrimaryImage({ type: "new", index: primaryImage.index - 1 });
    }
  };

  const removeExistingImage = (productImage: ProductImage) => {
    setExistingImages((prev) =>
      prev.filter((u) => u.imageID !== productImage.imageID),
    );
    setRemovedImageIDs((prev) => [...prev, productImage.imageID]);
    // If removed image was primary, clear primary selection
    if (
      primaryImage?.type === "existing" &&
      primaryImage.imageID === productImage.imageID
    ) {
      setPrimaryImage(null);
    }
  };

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

    // Step 1: Prepare data payload (without images)
    const payload = {
      ...form,
      productUoMs: finalUoms,
    };

    try {
      let productId: number;

      // Step 1: Create or Update product data
      if (mode === "create") {
        const createdProduct = await productAPI.create(payload);
        productId = createdProduct.productID;
      } else {
        if (!product) return;
        await productAPI.update(product.productID, payload);
        productId = product.productID;
      }

      // Step 2: Upload images ONLY if product creation/update succeeded
      const hasImageChanges =
        imageFiles.length > 0 ||
        removedImageIDs.length > 0 ||
        primaryImage !== null;

      if (hasImageChanges) {
        try {
          await productAPI.uploadImages(
            productId,
            imageFiles.length > 0 ? imageFiles : undefined,
            removedImageIDs.length > 0 ? removedImageIDs : undefined,
            primaryImage?.type === "existing"
              ? primaryImage.imageID
              : undefined,
            primaryImage?.type === "new" ? primaryImage.index : undefined,
          );
        } catch (imageError: any) {
          console.error("Image upload failed:", imageError);
          showNotification({
            title: "Warning",
            message: `Product saved, but image upload failed: ${imageError.response?.data?.message || imageError.message}`,
            type: "warning",
            allowDismiss: true,
          });
        }
      }

      setOpenSuccessDialog(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || err.message || "Failed to save product"}`,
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

        {/* IMAGES SECTION */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h6">Product Images</Typography>

            {(existingImages.length > 0 || imageFiles.length > 0) && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                {existingImages.map((img) => (
                  <Box
                    key={`existing-${img.imageID}`}
                    sx={{
                      position: "relative",
                      width: 120,
                      height: 120,
                      border: "1px solid",
                      borderColor:
                        primaryImage?.type === "existing" &&
                        primaryImage.imageID === img.imageID
                          ? "warning.main"
                          : "divider",
                      borderRadius: 1,
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={img.imageUrl}
                      alt={`Product image ${img.imageID}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    {primaryImage?.type === "existing" &&
                      primaryImage.imageID === img.imageID && (
                        <Typography
                          variant="caption"
                          sx={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            bgcolor: "rgba(255,165,0,0.75)",
                            color: "white",
                            textAlign: "center",
                            display: "block",
                          }}
                        >
                          Primary
                        </Typography>
                      )}
                    {!isView && (
                      <>
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 2,
                            left: 2,
                            bgcolor:
                              primaryImage?.type === "existing" &&
                              primaryImage.imageID === img.imageID
                                ? "rgba(255,165,0,0.75)"
                                : "rgba(0,0,0,0.55)",
                            color: "white",
                            p: 0.25,
                            "&:hover": {
                              bgcolor:
                                primaryImage?.type === "existing" &&
                                primaryImage.imageID === img.imageID
                                  ? "rgba(255,165,0,0.9)"
                                  : "rgba(0,0,0,0.75)",
                            },
                          }}
                          onClick={() =>
                            setPrimaryImage({
                              type: "existing",
                              imageID: img.imageID,
                            })
                          }
                          title="Set as Primary"
                        >
                          {primaryImage?.type === "existing" &&
                          primaryImage.imageID === img.imageID ? (
                            <Star fontSize="small" />
                          ) : (
                            <StarBorder fontSize="small" />
                          )}
                        </IconButton>
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 2,
                            right: 2,
                            bgcolor: "rgba(0,0,0,0.55)",
                            color: "white",
                            p: 0.25,
                            "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
                          }}
                          onClick={() => removeExistingImage(img)}
                        >
                          <Close fontSize="small" />
                        </IconButton>
                      </>
                    )}
                  </Box>
                ))}

                {imageFiles.map((file, i) => (
                  <Box
                    key={`new-${i}`}
                    sx={{
                      position: "relative",
                      width: 120,
                      height: 120,
                      border: "1px solid",
                      borderColor:
                        primaryImage?.type === "new" && primaryImage.index === i
                          ? "warning.main"
                          : "primary.main",
                      borderRadius: 1,
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={imagePreviewUrls[i]}
                      alt={file.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    {primaryImage?.type === "new" &&
                      primaryImage.index === i && (
                        <Typography
                          variant="caption"
                          sx={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            bgcolor: "rgba(255,165,0,0.75)",
                            color: "white",
                            textAlign: "center",
                            display: "block",
                          }}
                        >
                          Primary
                        </Typography>
                      )}
                    {!isView && (
                      <>
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 2,
                            left: 2,
                            bgcolor:
                              primaryImage?.type === "new" &&
                              primaryImage.index === i
                                ? "rgba(255,165,0,0.75)"
                                : "rgba(0,0,0,0.55)",
                            color: "white",
                            p: 0.25,
                            "&:hover": {
                              bgcolor:
                                primaryImage?.type === "new" &&
                                primaryImage.index === i
                                  ? "rgba(255,165,0,0.9)"
                                  : "rgba(0,0,0,0.75)",
                            },
                          }}
                          onClick={() =>
                            setPrimaryImage({ type: "new", index: i })
                          }
                          title="Set as Primary"
                        >
                          {primaryImage?.type === "new" &&
                          primaryImage.index === i ? (
                            <Star fontSize="small" />
                          ) : (
                            <StarBorder fontSize="small" />
                          )}
                        </IconButton>
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 2,
                            right: 2,
                            bgcolor: "rgba(0,0,0,0.55)",
                            color: "white",
                            p: 0.25,
                            "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
                          }}
                          onClick={() => removeNewImage(i)}
                        >
                          <Close fontSize="small" />
                        </IconButton>
                      </>
                    )}
                  </Box>
                ))}
              </Box>
            )}

            {!isView && (
              <>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  id="product-image-input"
                  style={{ display: "none" }}
                  onChange={handleImageChange}
                />
                <label htmlFor="product-image-input">
                  <Button
                    component="span"
                    variant="outlined"
                    startIcon={<CloudUpload />}
                  >
                    Upload Images (max 2 MB per file)
                  </Button>
                </label>
              </>
            )}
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
            onClick={() => navigate(`/products/${product.productID}/edit`)}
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
