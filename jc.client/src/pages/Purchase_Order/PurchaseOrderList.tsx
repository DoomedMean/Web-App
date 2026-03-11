import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type {
  PurchaseOrder,
  PurchaseOrderRequest,
} from "../../types/purchase/index";
import { purchaseOrderAPI } from "../../services/purchase/api";
import { supplierAPI, purchaseOrderTypeAPI } from "../../services/master/api";
import { usePermissions } from "../../hooks/usePermissions";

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
  Autocomplete,
  MenuItem,
  Pagination,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Fab,
} from "@mui/material";

import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

function PurchaseOrderPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Permission checks
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("PurchaseOrder");
  const hasAddPermission = canAdd("PurchaseOrder");
  const hasUpdatePermission = canUpdate("PurchaseOrder");

  const [searchParams, setSearchParams] = useSearchParams();

  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const [pageSize, setPageSize] = useState(
    Number(searchParams.get("pageSize") || 10),
  );

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || "",
  );
  const [appliedPageSize, setAppliedPageSize] = useState(pageSize);
  const [totalCount, setTotalCount] = useState(0);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [poTypes, setPoTypes] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  const [selectedPoType, setSelectedPoType] = useState<any | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<any | null>(null);

  const [orderDateFrom, setOrderDateFrom] = useState<Date | null>(
    searchParams.get("orderDateFrom")
      ? new Date(searchParams.get("orderDateFrom")!)
      : null,
  );
  const [orderDateTo, setOrderDateTo] = useState<Date | null>(
    searchParams.get("orderDateTo")
      ? new Date(searchParams.get("orderDateTo")!)
      : null,
  );

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const poTypeData = await purchaseOrderTypeAPI.getAll();
        const supplierData = await supplierAPI.getAll();

        setPoTypes(poTypeData);
        setSuppliers(supplierData);
      } catch (err) {
        console.error(err);
      }
    };

    loadFilters();
  }, []);

  useEffect(() => {
    loadPurchaseOrders();
  }, [searchParams]);

  const handleSearch = () => {
    const params: any = {
      page: 1,
      pageSize,
    };

    if (searchTerm) params.search = searchTerm;
    if (selectedPoType) params.poTypeID = selectedPoType.purchaseOrderTypeID;
    if (selectedSupplier) params.supplierID = selectedSupplier.supplierID;
    if (orderDateFrom) params.orderDateFrom = orderDateFrom.toISOString();
    if (orderDateTo) params.orderDateTo = orderDateTo.toISOString();

    setAppliedPageSize(pageSize);
    setPage(1);
    setSearchParams(params);
  };

  const loadPurchaseOrders = async () => {
    setLoading(true);
    setError("");
    try {
      // const data = await purchaseOrderAPI.getAll();

      const params: PurchaseOrderRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search"),
        poTypeID: searchParams.get("poTypeID")
          ? Number(searchParams.get("poTypeID"))
          : null,
        supplierID: searchParams.get("supplierID")
          ? Number(searchParams.get("supplierID"))
          : null,
        orderDateFrom: searchParams.get("orderDateFrom")
          ? new Date(searchParams.get("orderDateFrom")!)
          : null,
        orderDateTo: searchParams.get("orderDateTo")
          ? new Date(searchParams.get("orderDateTo")!)
          : null,
        status: null,
      };

      const data = await purchaseOrderAPI.getPage(params);
      setPurchaseOrders(data?.items ?? []);
      setTotalCount(data?.totalCount || 0);
    } catch (err: any) {
      setError(`ErrorID: ${err.response?.data?.traceId ?? ""}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (
    status: string,
  ): "default" | "primary" | "success" | "warning" | "error" | "secondary" => {
    switch (status) {
      case "Draft":
        return "default";
      case "Approve":
        return "secondary";
      case "Partial":
        return "warning";
      case "Complete":
        return "primary";
      case "Close":
        return "success";
      case "Void":
        return "error";
      default:
        return "default";
    }
  };

  // Check view permission before rendering
  if (!hasViewPermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to view. Please contact your administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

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

          {!isMobile && hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth={isMobile}
              onClick={() => navigate("/purchase-order/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create New PO
            </Button>
          )}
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

        {/* Filter */}
        {isMobile ? (
          <Accordion sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography fontWeight={600}>Filter</Typography>
            </AccordionSummary>

            <AccordionDetails>
              <Stack spacing={2}>
                <Autocomplete
                  options={poTypes}
                  value={selectedPoType}
                  onChange={(_, value) => setSelectedPoType(value)}
                  getOptionLabel={(option) => option.purchaseOrderTypeName}
                  renderInput={(params) => (
                    <TextField {...params} label="PO Type" size="small" />
                  )}
                />

                <Autocomplete
                  options={suppliers}
                  value={selectedSupplier}
                  onChange={(_, value) => setSelectedSupplier(value)}
                  getOptionLabel={(option) => option.supplierName}
                  renderInput={(params) => (
                    <TextField {...params} label="Supplier" size="small" />
                  )}
                />

                <TextField
                  type="date"
                  label="Order Date From"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    orderDateFrom
                      ? orderDateFrom.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setOrderDateFrom(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                <TextField
                  type="date"
                  label="Order Date To"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    orderDateTo ? orderDateTo.toISOString().split("T")[0] : ""
                  }
                  onChange={(e) =>
                    setOrderDateTo(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                <TextField
                  select
                  label="Page Size"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  size="small"
                >
                  {[10, 25, 50, 100].map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>

                <Button variant="contained" onClick={handleSearch}>
                  Apply Filter
                </Button>
              </Stack>
            </AccordionDetails>
          </Accordion>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(5, 1fr)" },
              gap: 2,
              mb: 3,
            }}
          >
            {/* PO Type */}
            <Autocomplete
              options={poTypes}
              value={selectedPoType}
              onChange={(_, value) => setSelectedPoType(value)}
              getOptionLabel={(option) => option.purchaseOrderTypeName}
              renderInput={(params) => (
                <TextField {...params} label="PO Type" size="small" />
              )}
            />

            {/* Supplier */}
            <Autocomplete
              options={suppliers}
              value={selectedSupplier}
              onChange={(_, value) => setSelectedSupplier(value)}
              getOptionLabel={(option) => option.supplierName}
              renderInput={(params) => (
                <TextField {...params} label="Supplier" size="small" />
              )}
            />

            {/* Date From */}
            <TextField
              type="date"
              label="Order Date From"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                orderDateFrom ? orderDateFrom.toISOString().split("T")[0] : ""
              }
              onChange={(e) =>
                setOrderDateFrom(
                  e.target.value ? new Date(e.target.value) : null,
                )
              }
            />

            {/* Date To */}
            <TextField
              type="date"
              label="Order Date To"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={orderDateTo ? orderDateTo.toISOString().split("T")[0] : ""}
              onChange={(e) =>
                setOrderDateTo(e.target.value ? new Date(e.target.value) : null)
              }
            />

            {/* Page Size */}
            <TextField
              select
              label="Page Size"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              size="small"
            >
              {[10, 25, 50, 100].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        )}

        <Stack direction={isMobile ? "column" : "row"} spacing={2}>
          {/* Search */}
          <TextField
            fullWidth
            placeholder="Search transaction number..."
            value={searchTerm}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ mb: 3 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button variant="contained" onClick={handleSearch}>
            Search
          </Button>

          <Button
            variant="outlined"
            onClick={() => {
              setSearchTerm("");
              setSelectedPoType(null);
              setSelectedSupplier(null);
              setOrderDateFrom(null);
              setOrderDateTo(null);
            }}
          >
            Clear
          </Button>
        </Stack>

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
                    {purchaseOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No purchase orders found
                        </TableCell>
                      </TableRow>
                    ) : (
                      purchaseOrders.map((po) => (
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
                            {new Date(po.orderDate).toLocaleDateString(
                              "id-ID",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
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
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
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
                            {hasUpdatePermission && (
                              <IconButton
                                color="error"
                                onClick={() =>
                                  navigate(
                                    `/purchase-orders/${po.purchaseOrderID}/edit`,
                                  )
                                }
                                disabled={true}
                              >
                                <EditIcon />
                              </IconButton>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                  <Pagination
                    count={Math.ceil(totalCount / appliedPageSize)}
                    page={page}
                    onChange={(_, value) => {
                      setSearchParams({
                        ...Object.fromEntries(searchParams.entries()),
                        page: value.toString(),
                        pageSize: appliedPageSize.toString(),
                      });
                      setPage(value);
                      loadPurchaseOrders();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {purchaseOrders.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No purchase order found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {purchaseOrders.map((po) => (
                      <Card
                        key={po.purchaseOrderID}
                        sx={{
                          borderRadius: 3,
                          boxShadow: 2,
                        }}
                      >
                        <CardContent>
                          <Stack spacing={1}>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                mb: 1,
                              }}
                            >
                              <Typography fontWeight={600}>
                                {po.purchaseOrderNo}
                              </Typography>
                              <Chip
                                size="small"
                                label={po.status}
                                color={getStatusColor(po.status)}
                              />
                            </Box>

                            <Typography variant="body2" color="text.secondary">
                              {po.supplier?.supplierName || po.supplierName}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                              {new Date(po.orderDate).toLocaleDateString(
                                "id-ID",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )}
                            </Typography>

                            <Typography
                              variant="h6"
                              color="primary"
                              sx={{ my: 1 }}
                            >
                              Rp {po.totalAmount.toLocaleString("id-ID")}
                            </Typography>

                            <Stack direction="row" spacing={1}>
                              <Button
                                fullWidth
                                color="primary"
                                variant="outlined"
                                startIcon={<Visibility />}
                                onClick={() =>
                                  navigate(
                                    `/purchase-orders/${po.purchaseOrderID}`,
                                  )
                                }
                              >
                                View Detail
                              </Button>
                              {hasUpdatePermission && (
                                <Button
                                  disabled={true}
                                  fullWidth
                                  variant="outlined"
                                  startIcon={<DeleteIcon />}
                                  onClick={() =>
                                    navigate(
                                      `/purchase-orders/${po.purchaseOrderID}/edit`,
                                    )
                                  }
                                >
                                  Edit
                                </Button>
                              )}
                            </Stack>
                          </Stack>
                        </CardContent>
                      </Card>
                    ))}
                  </Stack>
                )}
              </>
            )}
          </>
        )}

        {isMobile && hasAddPermission && (
          <Fab
            color="primary"
            sx={{
              position: "fixed",
              bottom: 20,
              right: 20,
            }}
            onClick={() => navigate("/purchase-order/create")}
          >
            <AddIcon />
          </Fab>
        )}
      </Paper>
    </Container>
  );
}

export default PurchaseOrderPage;
