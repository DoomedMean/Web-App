import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Button,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableSortLabel,
  IconButton,
  Toolbar,
  Alert,
  Stack,
  CircularProgress,
  TableContainer,
  Card,
  CardContent,
} from "@mui/material";
import {
  Add,
  Edit as EditIcon,
  Visibility,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { productAPI } from "../../../services/master/api";
import type { Product } from "../../../types/master";
import { usePermissions } from "../../../hooks/usePermissions";

type SortField =
  | "productName"
  | "productCode"
  | "category"
  | "baseUom"
  | "status";

export default function ProductList() {
  const navigate = useNavigate();

  // Permission checks
  const { canView, canAdd, canUpdate } = usePermissions();
    const hasViewPermission = canView("MasterData");
    const hasAddPermission = canAdd("MasterData");
    const hasUpdatePermission = canUpdate("MasterData");

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("productName");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const filteredProducts = products
      .filter((p) =>
        search
          ? p.productName.toLowerCase().includes(search.toLowerCase()) ||
            p.productCode.toLowerCase().includes(search.toLowerCase())
          : true,
      )
      .filter((p) =>
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? p.isActive
            : !p.isActive,
      )
      .sort((a, b) => {
        let result = 0;

        switch (sortField) {
          case "productName":
            result = a.productName.localeCompare(b.productName);
            break;
          case "productCode":
            result = a.productCode.localeCompare(b.productCode);
            break;
          case "category":
            result = a.categoryName.localeCompare(b.categoryName);
            break;
          case "baseUom":
            result = a.baseUomName.localeCompare(b.baseUomName);
            break;
          case "status":
            result = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
            break;
        }

        return sortDirection === "asc" ? result : -result;
      });

    setFilteredProducts(filteredProducts);
  }, [products, search, statusFilter, sortField, sortDirection]);

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await productAPI.getAll(true);
      setProducts(data);
      // setFilteredCustomers(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to load Products");
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleToggleActive = async (product: Product) => {
    const action = product.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this product?`)) return;

    try {
      await productAPI.toggleStatus(product.productID);
      setError("");
      await loadProducts();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Product name already exists";
        setError(errorMessage);
      } else if (error.response?.status === 404) {
        setError("Product not found");
      } else {
        setError(
          error.response?.data?.message || `Failed to ${action} product`,
        );
      }
    }
  };

  // Check view permission before rendering
  if (!hasViewPermission) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to view products. Please contact your administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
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
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate("/products/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Add New Product
            </Button>
          )}
        </Toolbar>

        {error && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* FILTER */}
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
              <MenuItem value="inactive">Inactive</MenuItem>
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
              <Typography>Loading...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              {/* TABLE */}
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "productCode"}
                        direction={sortDirection}
                        onClick={() => handleSort("productCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>

                    <TableCell>
                      <TableSortLabel
                        active={sortField === "productName"}
                        direction={sortDirection}
                        onClick={() => handleSort("productName")}
                      >
                        Name
                      </TableSortLabel>
                    </TableCell>

                    <TableCell>
                      <TableSortLabel
                        active={sortField === "category"}
                        direction={sortDirection}
                        onClick={() => handleSort("category")}
                      >
                        Category
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "baseUom"}
                        direction={sortDirection}
                        onClick={() => handleSort("baseUom")}
                      >
                        Base UoM
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "status"}
                        direction={sortDirection}
                        onClick={() => handleSort("status")}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No products found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((p) => (
                      <TableRow key={p.productID}>
                        <TableCell>{p.productCode}</TableCell>
                        <TableCell>{p.productName}</TableCell>
                        <TableCell>{p.categoryName}</TableCell>
                        <TableCell>{p.baseUomName}</TableCell>
                        <TableCell>
                          <Chip
                            label={p.isActive ? "Active" : "Inactive"}
                            color={p.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>

                        <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                          <IconButton
                            color="info"
                            onClick={() => navigate(`/products/${p.productID}`)}
                          >
                            <Visibility />
                          </IconButton>
                                {hasUpdatePermission && (
                              <>
                            <IconButton
                              color="primary"
                              onClick={() =>
                                navigate(`/products/${p.productID}/edit`)
                              }
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              color={p.isActive ? "error" : "success"}
                              onClick={() => handleToggleActive(p)}
                              size="small"
                            >
                              {p.isActive ? <BlockIcon /> : <ActivateIcon />}
                                        </IconButton>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* CARD VIEW FOR MOBILE */}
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
                            alignItems: "center",
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6">
                            {product.productName}
                          </Typography>
                          <Chip
                            label={product.isActive ? "Active" : "Inactive"}
                            color={product.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        {product.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {product.description}
                          </Typography>
                        )}
                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<Visibility />}
                            onClick={() =>
                              navigate(`/products/${product.productID}`)
                            }
                            fullWidth
                          >
                            View Detail
                          </Button>
                                  {hasAddPermission && (
                              <>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() =>
                                navigate(
                                  `/products/edit/${product.productID}`,
                                )
                              }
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
                            </>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          </>
        )}
      </Paper>
    </Container>
  );
}
