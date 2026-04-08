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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";

const STATUS_STYLES: Record<string, { bgcolor: string; color: string }> = {
  WaitingPayment: { bgcolor: "#FFA726", color: "#fff" },
  VerifyingPayment: { bgcolor: "#FF7043", color: "#fff" },
  Paid: { bgcolor: "#29B6F6", color: "#fff" },
  ReadyForShipment: { bgcolor: "#AB47BC", color: "#fff" },
  Shipping: { bgcolor: "#5C6BC0", color: "#fff" },
  Delivered: { bgcolor: "#26A69A", color: "#fff" },
  Completed: { bgcolor: "#66BB6A", color: "#fff" },
  Void: { bgcolor: "#EF5350", color: "#fff" },
  Returned: { bgcolor: "#EC407A", color: "#fff" },
  Refund: { bgcolor: "#8D6E63", color: "#fff" },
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
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to load orders.");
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
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Search"
                size="small"
                fullWidth
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                select
                label="Status"
                size="small"
                fullWidth
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: { sm: 180 } }}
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
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent>
              <Typography color="text.secondary" align="center">
                No orders found.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Desktop Table */}
            <Box sx={{ display: { xs: "none", md: "block" } }}>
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
                        Total
                      </TableCell>
                      <TableCell
                        sx={{ color: "white", fontWeight: 600 }}
                        align="right"
                      >
                        Final
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Date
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
                    {filtered.map((o, idx) => (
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
                            size="small"
                            sx={
                              STATUS_STYLES[o.status ?? ""] ?? {
                                bgcolor: "grey.400",
                                color: "#fff",
                              }
                            }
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
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* Mobile / Tablet Cards */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <Stack spacing={1.5}>
                {filtered.map((o) => (
                  <Card key={o.storeCustomerOrderID} variant="outlined">
                    <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        spacing={1.5}
                      >
                        <Box flex={1} minWidth={0}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            flexWrap="wrap"
                            mb={0.3}
                          >
                            <Typography fontWeight={600}>
                              {o.storeCustomerOrderNo ?? "-"}
                            </Typography>
                            <Chip
                              label={o.status ?? "-"}
                              size="small"
                              sx={
                                STATUS_STYLES[o.status ?? ""] ?? {
                                  bgcolor: "grey.400",
                                  color: "#fff",
                                }
                              }
                            />
                          </Stack>
                          <Typography variant="body2">
                            <strong>{o.receiverName}</strong> &middot;{" "}
                            {o.receiverPhoneNumber}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={2}
                            mt={0.5}
                            flexWrap="wrap"
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Payment:</strong> {o.paymentMethod}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Total:</strong>{" "}
                              {formatCurrency(o.totalPrice)}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Final:</strong>{" "}
                              {formatCurrency(o.finalPrice)}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Date:</strong>{" "}
                              {new Date(o.createdAt).toLocaleDateString(
                                "id-ID",
                              )}
                            </Typography>
                          </Stack>
                        </Box>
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
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Container>
  );
}
