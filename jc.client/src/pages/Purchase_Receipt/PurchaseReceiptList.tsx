import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type {
  PurchaseReceipt,
  PurchaseReceiptRequest,
} from "../../types/purchase/index";
import { purchaseReceiptAPI } from "../../services/purchase/api";
import { supplierAPI } from "../../services/master/api";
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

function PurchaseReceiptPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Permission checks
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("PurchaseReceipt");
  const hasAddPermission = canAdd("PurchaseReceipt");
  const hasUpdatePermission = canUpdate("PurchaseReceipt");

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
  const [purchaseReceipts, setPurchaseReceipts] = useState<PurchaseReceipt[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<any | null>(null);

  const [receiptDateFrom, setReceiptDateFrom] = useState<Date | null>(
    searchParams.get("receiptDateFrom")
      ? new Date(searchParams.get("receiptDateFrom")!)
      : null,
  );
  const [receiptDateTo, setReceiptDateTo] = useState<Date | null>(
    searchParams.get("receiptDateTo")
      ? new Date(searchParams.get("receiptDateTo")!)
      : null,
  );

  useEffect(() => {
    const loadFilters = async () => {
      try {
        supplierAPI.getAll().then(setSuppliers);
      } catch (err) {
        console.error(err);
      }
    };

    loadFilters();
  }, []);

  useEffect(() => {
    loadPurchaseReceipts();
  }, [searchParams]);

  const handleSearch = () => {
    const params: any = {
      page: 1,
      pageSize,
    };

    if (searchTerm) params.search = searchTerm;
    if (selectedSupplier) params.supplierID = selectedSupplier.supplierID;
    if (receiptDateFrom) params.receiptDateFrom = receiptDateFrom.toISOString();
    if (receiptDateTo) params.receiptDateTo = receiptDateTo.toISOString();

    setSearchTerm(searchTerm);
    setAppliedPageSize(pageSize);
    setPage(1);
    setSearchParams(params);
  };

  const loadPurchaseReceipts = async () => {
    setLoading(true);
    setError("");
    try {
      const params: PurchaseReceiptRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search"),
        supplierID: searchParams.get("supplierID")
          ? Number(searchParams.get("supplierID"))
          : null,
        receiptDateFrom: searchParams.get("receiptDateFrom")
          ? new Date(searchParams.get("receiptDateFrom")!)
          : null,
        receiptDateTo: searchParams.get("receiptDateTo")
          ? new Date(searchParams.get("receiptDateTo")!)
          : null,
        status: null,
      };

      const data = await purchaseReceiptAPI.getPage(params);
      setPurchaseReceipts(data?.items ?? []);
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
            <Typography variant="h4">Purchase Receipts</Typography>
            <Typography variant="body2" color="text.secondary">
              List & manage purchase receipts
            </Typography>
          </Box>

          {!isMobile && hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth={isMobile}
              onClick={() => navigate("/purchase-receipts/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create New Receipt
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
                  label="Receipt Date From"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    receiptDateFrom
                      ? receiptDateFrom.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setReceiptDateFrom(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                {/* Date To */}
                <TextField
                  type="date"
                  label="Receipt Date To"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={
                    receiptDateTo
                      ? receiptDateTo.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setReceiptDateTo(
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
              label="Receipt Date From"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                receiptDateFrom
                  ? receiptDateFrom.toISOString().split("T")[0]
                  : ""
              }
              onChange={(e) =>
                setReceiptDateFrom(
                  e.target.value ? new Date(e.target.value) : null,
                )
              }
            />

            {/* Date To */}
            <TextField
              type="date"
              label="Receipt Date To"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={
                receiptDateTo ? receiptDateTo.toISOString().split("T")[0] : ""
              }
              onChange={(e) =>
                setReceiptDateTo(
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
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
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
              setSelectedSupplier(null);
              setReceiptDateFrom(null);
              setReceiptDateTo(null);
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
              <Typography>Loading purchase receipts...</Typography>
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
                      <TableCell>GRN Number</TableCell>
                      <TableCell>PO Number</TableCell>
                      <TableCell>Supplier</TableCell>
                      <TableCell>Receipt Date</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {purchaseReceipts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No purchase receipts found
                        </TableCell>
                      </TableRow>
                    ) : (
                      purchaseReceipts.map((pr) => (
                        <TableRow key={pr.purchaseReceiptID} hover>
                          <TableCell>{pr.purchaseReceiptNo}</TableCell>
                          <TableCell>{pr.purchaseOrderNo}</TableCell>
                          <TableCell>{pr.supplierName}</TableCell>
                          <TableCell>
                            {new Date(pr.receiptDate).toLocaleDateString(
                              "id-ID",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </TableCell>
                          <TableCell align="right">
                            Rp {pr.totalAmount.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={pr.status}
                              color={getStatusColor(pr.status)}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                            <IconButton
                              color="primary"
                              onClick={() =>
                                navigate(
                                  `/purchase-receipts/${pr.purchaseReceiptID}`,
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
                                    `/purchase-receipts/${pr.purchaseReceiptID}/edit`,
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
                      loadPurchaseReceipts();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {purchaseReceipts.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No purchase receipt found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {purchaseReceipts.map((pr) => (
                      <Card
                        key={pr.purchaseReceiptID}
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
                              {pr.purchaseReceiptNo}
                            </Typography>
                            <Chip
                              size="small"
                              label={pr.status}
                              color={getStatusColor(pr.status)}
                            />
                          </Box>

                          <Typography variant="body2" color="text.secondary">
                            {pr.purchaseOrderNo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {pr.supplierName}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {new Date(pr.receiptDate).toLocaleDateString(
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
                            Rp {pr.totalAmount.toLocaleString("id-ID")}
                          </Typography>

                          <Stack direction="row" spacing={1}>
                            <Button
                              fullWidth
                              color="primary"
                              variant="outlined"
                              startIcon={<Visibility />}
                              onClick={() =>
                                navigate(
                                  `/purchase-receipts/${pr.purchaseReceiptID}`,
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
                                    `/purchase-receipts/${pr.purchaseReceiptID}/edit`,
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
            onClick={() => navigate("/purchase-receipts/create")}
          >
            <AddIcon />
          </Fab>
        )}
      </Paper>
    </Container>
  );
}

export default PurchaseReceiptPage;
