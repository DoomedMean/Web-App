import { useState, useEffect } from "react";
import type { Product } from "../../types";
import { productAPI } from "../../services/api";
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

type SortField = "productName" | "productCode" | "status";
type SortDirection = "asc" | "desc";

function ProductMaster() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("productName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    productCode: "",
    productName: "",
    purchase_price: 0,
    selling_price: 0,
    description: "",
    isActive: true,
  });

  // Get current user to check if admin
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = currentUser.roleID === 1;

  useEffect(() => {
    loadProducts();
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
    setError("");
    try {
      const data = await productAPI.getAll();
      setProducts(data);
      setFilteredProducts(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load products");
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
      purchase_price: 0,
      selling_price: 0,
      description: "",
      isActive: true,
    });
    setShowModal(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      productCode: product.productCode,
      productName: product.productName,
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
      description: product.description || "",
      isActive: product.isActive,
    });
    setShowModal(true);
  };

  const handleToggleActive = async (product: Product) => {
    const action = product.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this product?`)) return;

    try {
      await productAPI.update(product.productID, {
        productCode: product.productCode,
        productName: product.productName,
        purchase_price: product.purchase_price,
        selling_price: product.selling_price,
        description: product.description,
        isActive: !product.isActive,
      });
      setSuccess(`Product ${action}d successfully`);
      setError("");
      await loadProducts();
    } catch (err: any) {
      // Handle specific error status codes
      if (err.response?.status === 409) {
        const errorMessage =
          err.response?.data?.message || "Product code already exists";
        setError(errorMessage);
      } else if (err.response?.status === 404) {
        setError("Product not found");
      } else {
        setError(err.response?.data?.message || `Failed to ${action} product`);
      }
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const productData = {
        ...formData,
      };

      if (editingProduct) {
        await productAPI.update(editingProduct.productID, productData);
        setSuccess("Product updated successfully");
      } else {
        await productAPI.create(productData);
        setSuccess("Product created successfully");
      }

      setShowModal(false);
      await loadProducts();
    } catch (err: any) {
      // Handle specific error status codes
      if (err.response?.status === 409) {
        const errorMessage =
          err.response?.data?.message || "Product code already exists";
        setError(errorMessage);
      } else if (err.response?.status === 404) {
        setError("Product not found");
      } else {
        setError(err.response?.data?.message || "Failed to save product");
      }
      if (import.meta.env.DEV) {
        console.error(err);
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

        {error && (
          <Alert
            severity="error"
            sx={{ mt: 2, mb: 2 }}
            onClose={() => setError("")}
          >
            {error}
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
            placeholder="Search by product name, or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ mr: 1, color: "action.active" }} />
              ),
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
                    <TableCell align="right">Purchase Price</TableCell>
                    <TableCell align="right">Selling Price</TableCell>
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
                        <TableCell align="right">
                          Rp {product.purchase_price.toLocaleString("id-ID")}
                        </TableCell>
                        <TableCell align="right">
                          Rp {product.selling_price.toLocaleString("id-ID")}
                        </TableCell>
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
                          </Box>
                          <Chip
                            label={product.isActive ? "Active" : "Inactive"}
                            color={product.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          Purchase: Rp{" "}
                          {product.purchase_price.toLocaleString("id-ID")}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2 }}
                        >
                          Selling: Rp{" "}
                          {product.selling_price.toLocaleString("id-ID")}
                        </Typography>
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
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Product Code"
                value={formData.productCode}
                onChange={(e) =>
                  setFormData({ ...formData, productCode: e.target.value })
                }
                required
              />

              <TextField
                fullWidth
                label="Product Name"
                value={formData.productName}
                onChange={(e) =>
                  setFormData({ ...formData, productName: e.target.value })
                }
                required
              />

              <TextField
                fullWidth
                label="Purchase Price"
                type="number"
                inputProps={{ step: "0.01" }}
                value={formData.purchase_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    purchase_price: parseFloat(e.target.value) || 0,
                  })
                }
                required
              />

              <TextField
                fullWidth
                label="Selling Price"
                type="number"
                inputProps={{ step: "0.01" }}
                value={formData.selling_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    selling_price: parseFloat(e.target.value) || 0,
                  })
                }
                required
              />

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
