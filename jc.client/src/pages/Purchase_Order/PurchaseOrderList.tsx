import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PurchaseOrder } from "../../types/purchase/index";
import { purchaseOrderAPI } from "../../services/purchase/api";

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
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Toolbar,
  Card,
  CardContent,
  Stack,
  InputAdornment,
  useMediaQuery,
} from "@mui/material";

import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility,
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

function PurchaseOrderPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadPurchaseOrders();
  }, []);

  const loadPurchaseOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await purchaseOrderAPI.getAll();
      setPurchaseOrders(data);
    } catch (err) {
      setError("Failed to load purchase orders");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (!searchTerm) return purchaseOrders;

    return purchaseOrders.filter(
      (po) =>
        po.purchaseOrderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (po.supplier?.supplierName || po.supplierName || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()),
    );
  }, [purchaseOrders, searchTerm]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this purchase order?")) return;

    try {
      await purchaseOrderAPI.delete(id);
      setSuccess("Purchase order deleted");
      loadPurchaseOrders();
    } catch (err) {
      setError("Failed to delete purchase order");
      console.error(err);
    }
  };

  const getStatusColor = (
    status: string,
  ): "default" | "primary" | "success" | "warning" | "error" => {
    switch (status) {
      case "Draft":
        return "default";
      case "Pending":
        return "warning";
      case "Approved":
        return "primary";
      case "Completed":
        return "success";
      case "Cancelled":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        {/* Header */}
        <Toolbar
          disableGutters
          sx={{
            mb: 3,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4">Purchase Orders</Typography>
            <Typography variant="body2" color="text.secondary">
              List & manage purchase orders
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            fullWidth={isMobile}
            onClick={() => navigate("/purchase-order/create")}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Create New PO
          </Button>
        </Toolbar>

        {/* Alerts */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Search PO number or supplier..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        {/* Loading */}
        {loading ? (
          <Box
            sx={{
              minHeight: 200,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography>Loading purchase orders...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            {!isMobile && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>PO Number</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Supplier</TableCell>
                      <TableCell>Order Date</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {filteredOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No purchase orders found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredOrders.map((po) => (
                        <TableRow key={po.purchaseOrderID} hover>
                          <TableCell>{po.purchaseOrderNo}</TableCell>
                          <TableCell>
                            {po.purchaseOrderType?.purchaseOrderTypeName ||
                              po.purchaseOrderTypeName}
                          </TableCell>
                          <TableCell>
                            {po.supplier?.supplierName || po.supplierName}
                          </TableCell>
                          <TableCell>
                            {new Date(po.orderDate).toLocaleDateString("id-ID")}
                          </TableCell>
                          <TableCell align="right">
                            Rp {po.totalAmount.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={po.status}
                              color={getStatusColor(po.status)}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              color="primary"
                              onClick={() =>
                                navigate(
                                  `/purchase-orders/${po.purchaseOrderID}`,
                                )
                              }
                            >
                              <Visibility />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(po.purchaseOrderID!)}
                              disabled={true}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <Stack spacing={2}>
                {filteredOrders.map((po) => (
                  <Card key={po.purchaseOrderID} variant="outlined">
                    <CardContent>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography variant="subtitle2">
                          {po.purchaseOrderNo}
                        </Typography>
                        <Chip
                          size="small"
                          label={po.status}
                          color={getStatusColor(po.status)}
                        />
                      </Box>

                      <Typography fontWeight={600}>
                        {po.supplier?.supplierName || po.supplierName}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        {new Date(po.orderDate).toLocaleDateString("id-ID")}
                      </Typography>

                      <Typography variant="h6" color="primary" sx={{ my: 1 }}>
                        Rp {po.totalAmount.toLocaleString("id-ID")}
                      </Typography>

                      <Stack direction="row" spacing={1}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Visibility />}
                          onClick={() =>
                            navigate(`/purchase-orders/${po.purchaseOrderID}`)
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          fullWidth
                          color="error"
                          variant="outlined"
                          startIcon={<DeleteIcon />}
                          onClick={() => handleDelete(po.purchaseOrderID!)}
                          disabled={true}
                        >
                          Delete
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </>
        )}
      </Paper>
    </Container>
  );
}

export default PurchaseOrderPage;
