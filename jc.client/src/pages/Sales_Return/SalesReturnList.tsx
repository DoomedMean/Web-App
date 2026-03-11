import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { SalesReturn, SalesReturnRequest } from "../../types/sales/index";
import { salesReturnAPI } from "../../services/sales/api";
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
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

function SalesReturnPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Permission checks
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("SalesReturn");
  const hasAddPermission = canAdd("SalesReturn");
  const hasUpdatePermission = canUpdate("SalesReturn");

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
  const [salesReturns, setSalesReturns] = useState<SalesReturn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  const [returnDateFrom, setReturnDateFrom] = useState<Date | null>(
    searchParams.get("returnDateFrom")
      ? new Date(searchParams.get("returnDateFrom")!)
      : null,
  );
  const [returnDateTo, setReturnDateTo] = useState<Date | null>(
    searchParams.get("returnDateTo")
      ? new Date(searchParams.get("returnDateTo")!)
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
    loadSalesReturns();
  }, [searchParams]);

  const handleSearch = () => {
    const params: any = {
      page: 1,
      pageSize,
    };

    if (searchTerm) params.search = searchTerm;
    if (selectedCustomer) params.customerID = selectedCustomer.customerID;
    if (returnDateFrom) params.returnDateFrom = returnDateFrom.toISOString();
    if (returnDateTo) params.returnDateTo = returnDateTo.toISOString();

    setAppliedPageSize(pageSize);
    setPage(1);
    setSearchParams(params);
  };

  const loadSalesReturns = async () => {
    setLoading(true);
    setError("");
    try {
      const params: SalesReturnRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search"),
        customerID: searchParams.get("customerID")
          ? Number(searchParams.get("customerID"))
          : null,
        returnDateFrom: searchParams.get("returnDateFrom")
          ? new Date(searchParams.get("returnDateFrom")!)
          : null,
        returnDateTo: searchParams.get("returnDateTo")
          ? new Date(searchParams.get("returnDateTo")!)
          : null,
        status: null,
      };

      const data = await salesReturnAPI.getPage(params);
      setSalesReturns(data?.items ?? []);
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
            <Typography variant="h4">Sales Returns</Typography>
            <Typography variant="body2" color="text.secondary">
              List & manage sales returns
            </Typography>
          </Box>

          {!isMobile && hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth={isMobile}
              onClick={() => navigate("/sales-returns/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create New Return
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
                  label="Return Date From"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    returnDateFrom
                      ? returnDateFrom.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setReturnDateFrom(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                {/* Date To */}
                <TextField
                  type="date"
                  label="Return Date To"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    returnDateTo ? returnDateTo.toISOString().split("T")[0] : ""
                  }
                  onChange={(e) =>
                    setReturnDateTo(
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
              label="Return Date From"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                returnDateFrom ? returnDateFrom.toISOString().split("T")[0] : ""
              }
              onChange={(e) =>
                setReturnDateFrom(
                  e.target.value ? new Date(e.target.value) : null,
                )
              }
            />

            {/* Date To */}
            <TextField
              type="date"
              label="Return Date To"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                returnDateTo ? returnDateTo.toISOString().split("T")[0] : ""
              }
              onChange={(e) =>
                setReturnDateTo(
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
            placeholder="Search transaction or reference number..."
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
              setReturnDateFrom(null);
              setReturnDateTo(null);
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
              <Typography>Loading sales returns...</Typography>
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
                      <TableCell>SR Number</TableCell>
                      <TableCell>SO Number</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Return Date</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {salesReturns.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No sales returns found
                        </TableCell>
                      </TableRow>
                    ) : (
                      salesReturns.map((sr) => (
                        <TableRow key={sr.salesReturnID} hover>
                          <TableCell>{sr.salesReturnNo}</TableCell>
                          <TableCell>{sr.salesDeliveryNo}</TableCell>
                          <TableCell>{sr.customerName}</TableCell>
                          <TableCell>
                            {new Date(sr.returnDate).toLocaleDateString(
                              "id-ID",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </TableCell>
                          <TableCell align="right">
                            Rp {sr.totalAmount.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={sr.status}
                              color={getStatusColor(sr.status)}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                            <IconButton
                              color="primary"
                              onClick={() =>
                                navigate(`/sales-returns/${sr.salesReturnID}`)
                              }
                            >
                              <Visibility />
                            </IconButton>
                            {hasUpdatePermission && (
                              <IconButton
                                color="error"
                                onClick={() =>
                                  navigate(
                                    `/sales-returns/${sr.salesReturnID}/edit`,
                                  )
                                }
                                disabled={true}
                                sx={{ display: "none" }}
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
                      loadSalesReturns();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {salesReturns.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No sales return found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {salesReturns.map((sr) => (
                      <Card
                        key={sr.salesReturnID}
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
                              {sr.salesReturnNo}
                            </Typography>
                            <Chip
                              size="small"
                              label={sr.status}
                              color={getStatusColor(sr.status)}
                            />
                          </Box>

                          <Typography variant="body2" color="text.secondary">
                            {sr.salesDeliveryNo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {sr.customerName}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {new Date(sr.returnDate).toLocaleDateString(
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
                            Rp {sr.totalAmount.toLocaleString("id-ID")}
                          </Typography>

                          <Stack direction="row" spacing={1}>
                            <Button
                              fullWidth
                              color="primary"
                              variant="outlined"
                              startIcon={<Visibility />}
                              onClick={() =>
                                navigate(`/sales-returns/${sr.salesReturnID}`)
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
                                    `/sales-returns/${sr.salesReturnID}/edit`,
                                  )
                                }
                                sx={{ display: "none" }}
                              >
                                Edit
                              </Button>
                            )}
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
            onClick={() => navigate("/sales-returns/create")}
          >
            <AddIcon />
          </Fab>
        )}
      </Paper>
    </Container>
  );
}

export default SalesReturnPage;
