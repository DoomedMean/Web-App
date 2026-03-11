import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type {
  SalesDelivered,
  SalesDeliveredRequest,
} from "../../types/sales/index";
import { salesDeliveredAPI } from "../../services/sales/api";
import { customerAPI } from "../../services/master/api";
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
  Search as SearchIcon,
  Visibility,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

function SalesDeliveredList() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Permission checks
  const { canView, canAdd } = usePermissions();
  const hasViewPermission = canView("SalesDelivery");
  const hasAddPermission = canAdd("SalesDelivery");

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [salesDelivered, setSalesDelivered] = useState<SalesDelivered[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [deliveryDateFrom, setDeliveryDateFrom] = useState<Date | null>(
    searchParams.get("deliveryDateFrom")
      ? new Date(searchParams.get("deliveryDateFrom")!)
      : null,
  );
  const [deliveryDateTo, setDeliveryDateTo] = useState<Date | null>(
    searchParams.get("deliveryDateTo")
      ? new Date(searchParams.get("deliveryDateTo")!)
      : null,
  );

  useEffect(() => {
    const loadFilters = async () => {
      try {
        customerAPI.getAll().then(setCustomers);
      } catch (err) {
        console.error(err);
      }
    };

    loadFilters();
  }, []);

  useEffect(() => {
    loadSalesDelivered();
  }, [searchParams]);

  const handleSearch = () => {
    const params: any = {
      page: 1,
      pageSize,
    };

    if (searchTerm) params.search = searchTerm;
    if (selectedCustomer) params.customerID = selectedCustomer.customerID;
    if (deliveryDateFrom)
      params.deliveryDateFrom = deliveryDateFrom.toISOString();
    if (deliveryDateTo) params.deliveryDateTo = deliveryDateTo.toISOString();

    setAppliedPageSize(pageSize);
    setPage(1);
    setSearchParams(params);
  };

  const loadSalesDelivered = async () => {
    setLoading(true);
    setError("");
    try {
      const params: SalesDeliveredRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search"),
        customerID: searchParams.get("customerID")
          ? Number(searchParams.get("customerID"))
          : null,
        deliveryDateFrom: searchParams.get("deliveryDateFrom")
          ? new Date(searchParams.get("deliveryDateFrom")!)
          : null,
        deliveryDateTo: searchParams.get("deliveryDateTo")
          ? new Date(searchParams.get("deliveryDateTo")!)
          : null,
        status: null,
      };

      const data = await salesDeliveredAPI.getPage(params);
      setSalesDelivered(data?.items ?? []);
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
            You don't have permission to view. Please contact your
            administrator.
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
            <Typography variant="h4">Sales Delivered</Typography>
            <Typography variant="body2" color="text.secondary">
              List & manage sales delivered
            </Typography>
          </Box>

          {!isMobile && hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth={isMobile}
              onClick={() => navigate("/sales-delivered/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create New Delivery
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
                {/* Customer */}
                <Autocomplete
                  options={customers}
                  value={selectedCustomer}
                  onChange={(_, value) => setSelectedCustomer(value)}
                  getOptionLabel={(option) => option.customerName}
                  renderInput={(params) => (
                    <TextField {...params} label="Customer" size="small" />
                  )}
                />

                {/* Date From */}
                <TextField
                  type="date"
                  label="Delivery Date From"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    deliveryDateFrom
                      ? deliveryDateFrom.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setDeliveryDateFrom(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                {/* Date To */}
                <TextField
                  type="date"
                  label="Delivery Date To"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    deliveryDateTo
                      ? deliveryDateTo.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setDeliveryDateTo(
                      e.target.value ? new Date(e.target.value) : null,
                    )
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
              gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" },
              gap: 2,
              mb: 3,
            }}
          >
            {/* Customer */}
            <Autocomplete
              options={customers}
              value={selectedCustomer}
              onChange={(_, value) => setSelectedCustomer(value)}
              getOptionLabel={(option) => option.customerName}
              renderInput={(params) => (
                <TextField {...params} label="Customer" size="small" />
              )}
            />

            {/* Date From */}
            <TextField
              type="date"
              label="Delivery Date From"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                deliveryDateFrom
                  ? deliveryDateFrom.toISOString().split("T")[0]
                  : ""
              }
              onChange={(e) =>
                setDeliveryDateFrom(
                  e.target.value ? new Date(e.target.value) : null,
                )
              }
            />

            {/* Date To */}
            <TextField
              type="date"
              label="Delivery Date To"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                deliveryDateTo ? deliveryDateTo.toISOString().split("T")[0] : ""
              }
              onChange={(e) =>
                setDeliveryDateTo(
                  e.target.value ? new Date(e.target.value) : null,
                )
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
              setSelectedCustomer(null);
              setDeliveryDateFrom(null);
              setDeliveryDateTo(null);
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
              <Typography>Loading Sales deliveries...</Typography>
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
                      <TableCell>DO Number</TableCell>
                      <TableCell>SO Number</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Delivery Date</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {salesDelivered.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No sales deliveries found
                        </TableCell>
                      </TableRow>
                    ) : (
                      salesDelivered.map((sd) => (
                        <TableRow key={sd.salesDeliveryID} hover>
                          <TableCell>{sd.salesDeliveryNo}</TableCell>
                          <TableCell>{sd.salesOrderNo}</TableCell>
                          <TableCell>{sd.customerName}</TableCell>
                          <TableCell>
                            {new Date(sd.deliveryDate).toLocaleDateString(
                              "id-ID",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </TableCell>
                          <TableCell align="right">
                            Rp {sd.totalAmount.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={sd.status}
                              color={getStatusColor(sd.status)}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              color="primary"
                              onClick={() =>
                                navigate(
                                  `/sales-delivered/${sd.salesDeliveryID}`,
                                )
                              }
                            >
                              <Visibility />
                            </IconButton>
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
                      loadSalesDelivered();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {salesDelivered.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No sales deliveries found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {salesDelivered.map((sd) => (
                      <Card
                        key={sd.salesDeliveryID}
                        sx={{
                          borderRadius: 3,
                          boxShadow: 2,
                        }}
                      >
                        <CardContent>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              mb: 1,
                            }}
                          >
                            <Typography fontWeight={600}>
                              {sd.salesDeliveryNo}
                            </Typography>
                            <Chip
                              size="small"
                              label={sd.status}
                              color={getStatusColor(sd.status)}
                            />
                          </Box>

                          <Typography variant="body2" color="text.secondary">
                            {sd.salesOrderNo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {sd.customerName}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {new Date(sd.deliveryDate).toLocaleDateString(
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
                            Rp {sd.totalAmount.toLocaleString("id-ID")}
                          </Typography>

                          <Stack direction="row" spacing={1}>
                            <Button
                              fullWidth
                              color="primary"
                              variant="outlined"
                              startIcon={<Visibility />}
                              onClick={() =>
                                navigate(
                                  `/sales-delivered/${sd.salesDeliveryID}`,
                                )
                              }
                            >
                              View Detail
                            </Button>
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
            onClick={() => navigate("/sales-delivered/create")}
          >
            <AddIcon />
          </Fab>
        )}
      </Paper>
    </Container>
  );
}

export default SalesDeliveredList;
