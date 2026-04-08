import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { StoreCustomerOrder } from "../../../types/ecommerce";
import { storeCustomerOrderAPI } from "../../../services/ecommerce/api";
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
  MenuItem,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";

const STATUS_COLORS: Record<
  string,
  "default" | "warning" | "info" | "success" | "error"
> = {
  WaitingPayment: "warning",
  Paid: "info",
  Processing: "info",
  Shipped: "info",
  Delivered: "success",
  Cancelled: "error",
};

const STATUS_OPTIONS = [
  "",
  "WaitingPayment",
  "Paid",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function StoreCustomerOrderList() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<StoreCustomerOrder[]>([]);
  const [filtered, setFiltered] = useState<StoreCustomerOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    setFiltered(
      orders.filter(
        (o) =>
          (!statusFilter || o.status === statusFilter) &&
          (o.storeCustomerOrderNo?.toLowerCase().includes(term) ||
            o.receiverName.toLowerCase().includes(term) ||
            o.receiverPhoneNumber.toLowerCase().includes(term)),
      ),
    );
  }, [searchTerm, statusFilter, orders]);

  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await storeCustomerOrderAPI.getAll();
      setOrders(data);
      setFiltered(data);
    } catch {
      setError("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 3 }}>
        <Toolbar disableGutters sx={{ mb: 2 }}>
          <Typography variant="h5" fontWeight={600} sx={{ flexGrow: 1 }}>
            Store Customer Orders
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/ecommerce/orders/create")}
          >
            New Order
          </Button>
        </Toolbar>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <TextField
                label="Search"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 280 }}
              />
              <TextField
                select
                label="Status"
                size="small"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ width: 200 }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s || "All Status"}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </CardContent>
        </Card>

        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: "primary.main" }}>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    #
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    Order No
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    Receiver
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    Phone
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    Payment
                  </TableCell>
                  <TableCell
                    sx={{ color: "white", fontWeight: 600 }}
                    align="right"
                  >
                    Total Price
                  </TableCell>
                  <TableCell
                    sx={{ color: "white", fontWeight: 600 }}
                    align="right"
                  >
                    Final Price
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 600 }}>
                    Order Date
                  </TableCell>
                  <TableCell
                    sx={{ color: "white", fontWeight: 600 }}
                    align="center"
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      No orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((o, idx) => (
                    <TableRow key={o.storeCustomerOrderID} hover>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>{o.storeCustomerOrderNo ?? "-"}</TableCell>
                      <TableCell>{o.receiverName}</TableCell>
                      <TableCell>{o.receiverPhoneNumber}</TableCell>
                      <TableCell>{o.paymentMethod}</TableCell>
                      <TableCell align="right">
                        {formatCurrency(o.totalPrice)}
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(o.finalPrice)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={o.status ?? "-"}
                          color={STATUS_COLORS[o.status ?? ""] ?? "default"}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(o.createdAt).toLocaleDateString("id-ID")}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Detail">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() =>
                              navigate(
                                `/ecommerce/orders/${o.storeCustomerOrderID}`,
                              )
                            }
                          >
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Container>
  );
}
