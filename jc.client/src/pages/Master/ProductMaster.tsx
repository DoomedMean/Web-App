import { useState, useEffect } from "react";
import type {
  Product,
  UoM,
  ProductUOM,
  Category,
} from "../../types/master/index";
import { productAPI, uomAPI, categoryAPI } from "../../services/master/api";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Toolbar,
  Card,
  CardContent,
  Stack,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TableSortLabel,
  FormControlLabel,
  Switch,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
} from "@mui/icons-material";

type SortField =
  | "productName"
  | "productCode"
  | "category"
  | "baseUom"
  | "status";
type SortDirection = "asc" | "desc";

function ProductMaster() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [uoms, setUoms] = useState<UoM[]>([]);
  const [productUOMs, setProductUOMs] = useState<ProductUOM[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("productName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    productCode: "",
    productName: "",
    baseUomCode: -1,
    categoryCode: -1,
    description: "",
    isActive: true,
  });

  // Get current user to check if admin
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = currentUser.roleID === 1;

  useEffect(() => {
    loadProducts();
    loadUOMs();
  }, []);

  useEffect(() => {
    let filtered = products;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.productCode.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Apply status filter
    if (statusFilter === "active") {
      filtered = filtered.filter((p) => p.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((p) => !p.isActive);
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "productName") {
        compareResult = a.productName.localeCompare(b.productName);
      } else if (sortField === "productCode") {
        compareResult = a.productCode.localeCompare(b.productCode);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      } else if (sortField === "category") {
        compareResult = a.categoryName.localeCompare(b.categoryName);
      } else if (sortField === "baseUom") {
        compareResult = a.baseUomName.localeCompare(b.baseUomName);
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredProducts(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, products]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await productAPI.getAll(true);
      setProducts(data);
      setFilteredProducts(data);
    } catch (err: any) {
      setPageError(err.response?.data?.message || "Failed to load products");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadUOMs = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await uomAPI.getAll();
      setUoms(data);
    } catch (err: any) {
      setPageError(err.response?.data?.message || "Failed to load UOMs");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await categoryAPI.getAll();
      setCategories(data);
    } catch (err: any) {
      setPageError(err.response?.data?.message || "Failed to load categories");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setFormData({
      productCode: "",
      productName: "",
      baseUomCode: -1,
      description: "",
      categoryCode: -1,
      isActive: true,
    });
    loadUOMs();
    loadCategories();
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      productCode: product.productCode,
      productName: product.productName,
      baseUomCode: product.baseUomID,
      description: product.description || "",
      categoryCode: product.categoryID || -1,
      isActive: product.isActive,
    });
    const existingUOMs: ProductUOM[] =
      product.productUOMs?.map((u) => ({ ...u })) || [];

    // Ensure Base UOM is included
    if (!existingUOMs.some((u) => u.uomID === product.baseUomID)) {
      const base = uoms.find((u) => u.uomID === product.baseUomID);
      if (base) {
        existingUOMs.unshift({
          uomID: base.uomID,
          uomName: base.uomName,
          productID: product.productID,
          productName: product.productName,
          conversionFactor: 1,
          purchase_price: 0,
          selling_price: 0,
        });
      }
    }
    loadUOMs();
    loadCategories();
    setProductUOMs(existingUOMs);
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (product: Product) => {
    const action = product.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this product?`)) return;

    try {
      await productAPI.update(product.productID, {
        productCode: product.productCode,
        productName: product.productName,
        baseUomID: product.baseUomID,
        description: product.description,
        isActive: !product.isActive,
      });
      setSuccess(`Product ${action}d successfully`);
      setPageError("");
      await loadProducts();
    } catch (err: any) {
      // Handle specific error status codes
      if (err.response?.status === 409) {
        const errorMessage =
          err.response?.data?.message || "Product code already exists";
        setPageError(errorMessage);
      } else if (err.response?.status === 404) {
        setPageError("Product not found");
      } else {
        setPageError(
          err.response?.data?.message || `Failed to ${action} product`,
        );
      }
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.baseUomCode <= 0) {
      setModalError("Base UOM must be selected");
      return;
    }

    let finalUOMs = [...productUOMs];
    if (!finalUOMs.some((u) => u.uomID === formData.baseUomCode)) {
      const base = uoms.find((u) => u.uomID === formData.baseUomCode);
      if (base) {
        finalUOMs.unshift({
          uomID: base.uomID,
          uomName: base.uomName,
          productID: editingProduct?.productID || -1,
          productName: formData.productName,
          conversionFactor: 1,
          purchase_price: 0,
          selling_price: 0,
        });
      }
    }

    // Filter out incomplete UOM entries
    finalUOMs = finalUOMs.filter((u) => u.uomID > 0 && u.conversionFactor > 0);

    if (finalUOMs.length === 0) {
      setModalError("At least one valid UOM must be added with prices");
      return;
    }
    setModalError("");
    setSuccess("");

    try {
      const productData = {
        ...formData,
        productUOMs: finalUOMs,
      };

      if (editingProduct) {
        await productAPI.update(editingProduct.productID, productData);
        setSuccess("Product updated successfully");
      } else {
        await productAPI.create(productData);
        setSuccess("Product added successfully");
      }

      setShowModal(false);
      await loadProducts();
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.status === 400) {
          const validationErrors = error.response?.data?.errors as
            | Record<string, string[]>
            | undefined;
          if (validationErrors) {
            const firstError =
              validationErrors && Object.values(validationErrors).length > 0
                ? Object.values(validationErrors)[0][0]
                : "Invalid input data";
            setModalError(firstError || "Invalid input data");
          } else {
            setModalError(error.response?.data?.message || "Bad request");
          }
        } else if (error.response?.status === 409) {
          const errorMessage =
            error.response?.data?.message || "Product code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Product code not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save product",
          );
        }
      } else {
        setModalError(
          "Unexpected error occurred. Please contact IT Administrator.",
        );
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Toolbar
          sx={{
            pl: 0,
            pr: 0,
            mb: 2,
            gap: 2,
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
          }}
        >
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>
            Product Master
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Create Product
          </Button>
        </Toolbar>

        {pageError && (
          <Alert
            severity="error"
            sx={{ mt: 2, mb: 2 }}
            onClose={() => setPageError("")}
          >
            {pageError}
          </Alert>
        )}
        {success && (
          <Alert
            severity="success"
            sx={{ mt: 2, mb: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 3,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              },
            }}
            sx={{ flex: 1 }}
          />

          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "inactive")
              }
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">InActive</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: 200,
            }}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography>Loading products...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "productCode"}
                        direction={
                          sortField === "productCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("productCode")}
                      >
                        Product Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "productName"}
                        direction={
                          sortField === "productName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("productName")}
                      >
                        Product Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "category"}
                        direction={
                          sortField === "category" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("category")}
                      >
                        Category
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "baseUom"}
                        direction={
                          sortField === "baseUom" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("baseUom")}
                      >
                        Base UOM
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "status"}
                        direction={
                          sortField === "status" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("status")}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    {isAdmin && <TableCell align="right">Actions</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={isAdmin ? 7 : 6} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No products found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow key={product.productID} hover>
                        <TableCell>{product.productCode}</TableCell>
                        <TableCell>{product.productName}</TableCell>
                        <TableCell>{product.categoryName}</TableCell>
                        <TableCell>{product.baseUomName}</TableCell>
                        <TableCell>
                          <Chip
                            label={product.isActive ? "Active" : "Inactive"}
                            color={product.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {isAdmin && (
                          <TableCell align="right">
                            <Tooltip title="Edit Product">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(product)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={
                                product.isActive ? "Deactivate" : "Activate"
                              }
                            >
                              <IconButton
                                color={product.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(product)}
                                size="small"
                              >
                                {product.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )}
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Mobile Card View */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredProducts.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No products found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredProducts.map((product) => (
                    <Card key={product.productID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 2,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {product.productCode}
                            </Typography>
                            <Typography variant="h6">
                              {product.productName}
                            </Typography>
                            <Typography variant="h6">
                              {product.categoryName}
                            </Typography>
                            <Typography variant="h6">
                              {product.baseUomName}
                            </Typography>
                          </Box>
                          <Chip
                            label={product.isActive ? "Active" : "Inactive"}
                            color={product.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        {isAdmin && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(product)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={product.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                product.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )
                              }
                              onClick={() => handleToggleActive(product)}
                              fullWidth
                            >
                              {product.isActive ? "Deactivate" : "Activate"}
                            </Button>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          </>
        )}
      </Paper>

      {/* Edit/Create Product Modal */}
      <Dialog
        open={showModal}
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingProduct ? "Edit Product" : "Create Product"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            {modalError && (
              <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                {modalError}
              </Alert>
            )}
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Product Code"
                value={formData.productCode}
                onChange={(e) =>
                  setFormData({ ...formData, productCode: e.target.value })
                }
                required
                slotProps={{
                  htmlInput: {
                    pattern: ".*\\S.*",
                    title: "Code cannot be empty",
                    maxLength: 10,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Product Name"
                value={formData.productName}
                onChange={(e) =>
                  setFormData({ ...formData, productName: e.target.value })
                }
                required
                slotProps={{
                  htmlInput: {
                    maxLength: 150,
                  },
                }}
              />

              <FormControl fullWidth required>
                <InputLabel id="category-label">Category</InputLabel>
                <Select
                  labelId="category-label"
                  label="Category"
                  value={formData.categoryCode}
                  displayEmpty
                  renderValue={(selected) => {
                    if (selected === -1) {
                      return (
                        <Typography color="text.secondary">
                          Select Category
                        </Typography>
                      );
                    }
                    const category = categories.find(
                      (c) => c.categoryID === selected,
                    );
                    return category ? `${category.categoryName}` : "";
                  }}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      categoryCode: e.target.value,
                    })
                  }
                >
                  <MenuItem value={-1} disabled>
                    No options
                  </MenuItem>
                  {categories.map((category) => (
                    <MenuItem
                      key={category.categoryID}
                      value={category.categoryID}
                    >
                      {category.categoryName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth required>
                <InputLabel id="base-uom-label">Base UOM</InputLabel>
                <Select
                  labelId="base-uom-label"
                  label="Base UOM"
                  value={formData.baseUomCode}
                  displayEmpty
                  renderValue={(selected) => {
                    if (selected === -1) {
                      return (
                        <Typography color="text.secondary">
                          Select Base UOM
                        </Typography>
                      );
                    }
                    const uom = uoms.find((u) => u.uomID === selected);
                    return uom ? `${uom.uomName}` : "";
                  }}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      baseUomCode: e.target.value,
                    })
                  }
                >
                  <MenuItem value={-1} disabled>
                    No options
                  </MenuItem>
                  {uoms.map((uom) => (
                    <MenuItem key={uom.uomID} value={uom.uomID}>
                      {uom.uomName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                type="number"
                label="Purchase Price"
                required
                value={
                  productUOMs.find((u) => u.uomID === formData.baseUomCode)
                    ?.purchase_price || 0
                }
                onChange={(e) => {
                  const arr = [...productUOMs];
                  const idx = arr.findIndex(
                    (u) => u.uomID === formData.baseUomCode,
                  );
                  if (idx >= 0) {
                    arr[idx].purchase_price = Number(e.target.value);
                    setProductUOMs(arr);
                  }
                }}
              />
              <TextField
                type="number"
                label="Selling Price"
                required
                value={
                  productUOMs.find((u) => u.uomID === formData.baseUomCode)
                    ?.selling_price || 0
                }
                onChange={(e) => {
                  const arr = [...productUOMs];
                  const idx = arr.findIndex(
                    (u) => u.uomID === formData.baseUomCode,
                  );
                  if (idx >= 0) {
                    arr[idx].selling_price = Number(e.target.value);
                    setProductUOMs(arr);
                  }
                }}
              />

              <Stack spacing={2}>
                {productUOMs.map((puom, index) => (
                  <Box
                    key={puom.uomID}
                    sx={{
                      display: "flex",
                      gap: 1,
                      alignItems: "center",
                      flexDirection: { xs: "column", sm: "row" },
                    }}
                  >
                    <FormControl fullWidth={true} sx={{ flex: 2 }}>
                      <InputLabel>UOM</InputLabel>
                      <Select
                        value={puom.uomID}
                        onChange={(e) => {
                          const newUOMs = [...productUOMs];
                          newUOMs[index].uomID = Number(e.target.value);
                          setProductUOMs(newUOMs);
                        }}
                      >
                        <MenuItem value={-1} disabled>
                          Select UOM
                        </MenuItem>
                        {uoms.map((u) => (
                          <MenuItem key={u.uomID} value={u.uomID}>
                            {u.uomName}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <TextField
                      fullWidth={true}
                      type="number"
                      label="Conversion Factor"
                      value={puom.conversionFactor}
                      onChange={(e) => {
                        const newUOMs = [...productUOMs];
                        newUOMs[index].conversionFactor = Number(
                          e.target.value,
                        );
                        setProductUOMs(newUOMs);
                      }}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      fullWidth={true}
                      type="number"
                      label="Purchase Price"
                      value={puom.purchase_price}
                      onChange={(e) => {
                        const newUOMs = [...productUOMs];
                        newUOMs[index].purchase_price = Number(e.target.value);
                        setProductUOMs(newUOMs);
                      }}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      fullWidth={true}
                      type="number"
                      label="Sell Price"
                      value={puom.selling_price}
                      onChange={(e) => {
                        const newUOMs = [...productUOMs];
                        newUOMs[index].selling_price = Number(e.target.value);
                        setProductUOMs(newUOMs);
                      }}
                      sx={{ flex: 1 }}
                    />
                    <IconButton
                      sx={{ alignSelf: "center" }}
                      color="error"
                      onClick={() => {
                        const newUOMs = productUOMs.filter(
                          (_, i) => i !== index,
                        );
                        setProductUOMs(newUOMs);
                      }}
                    >
                      <BlockIcon />
                    </IconButton>
                  </Box>
                ))}

                <Button
                  variant="outlined"
                  onClick={() =>
                    setProductUOMs([
                      ...productUOMs,
                      {
                        uomID: -1,
                        purchase_price: 0,
                        selling_price: 0,
                        productID: -1,
                        productName: "",
                        uomName: "",
                        conversionFactor: 1,
                      },
                    ])
                  }
                >
                  Add UOM
                </Button>
              </Stack>

              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              {/* Show isActive only when creating new product */}
              {!editingProduct && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({ ...formData, isActive: e.target.checked })
                      }
                      color="primary"
                    />
                  }
                  label={formData.isActive ? "Active" : "Inactive"}
                />
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingProduct ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default ProductMaster;
