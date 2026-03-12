import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type {
  StockMovement,
  StockMovementRequest,
} from "../../types/stock/index";
import { stockMovementAPI } from "../../services/stock/api";
import { locationAPI } from "../../services/master/api";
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
} from "@mui/material";

import {
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

function StockMovementPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { canView } = usePermissions();
  const hasViewPermission = canView("StockMovement");

  const [searchParams, setSearchParams] = useSearchParams();

  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const [pageSize, setPageSize] = useState(
    Number(searchParams.get("pageSize") || 100),
  );

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || "",
  );

  const [dateFrom, setDateFrom] = useState<Date | null>(
    searchParams.get("dateFrom")
      ? new Date(searchParams.get("dateFrom")!)
      : new Date(),
  );

  const [dateTo, setDateTo] = useState<Date | null>(
    searchParams.get("dateTo")
      ? new Date(searchParams.get("dateTo")!)
      : new Date(),
  );

  const [appliedPageSize, setAppliedPageSize] = useState(pageSize);
  const [totalCount, setTotalCount] = useState(0);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any | null>(null);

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

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const data = await locationAPI.getAll();
        setLocations(data);

        const defaultLocation = data.find((loc: any) => loc.locationID === 1);

        if (defaultLocation) {
          setSelectedLocation(defaultLocation);
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadFilters();
  }, []);

  useEffect(() => {
    loadStockMovements();
  }, [searchParams]);

  const handleSearch = () => {
    const params: any = {
      page: 1,
      pageSize,
    };

    if (searchTerm) params.search = searchTerm;
    if (selectedLocation) params.locationID = selectedLocation.locationID;
    if (dateFrom) params.dateFrom = dateFrom.toISOString();
    if (dateTo) params.dateTo = dateTo.toISOString();

    setAppliedPageSize(pageSize);
    setPage(1);
    setSearchParams(params);
  };

  const loadStockMovements = async () => {
    setLoading(true);
    setError("");
    try {
      const params: StockMovementRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 100),
        searchTerm: searchParams.get("search"),
        locationID: searchParams.get("locationID")
          ? Number(searchParams.get("locationID"))
          : null,
        dateFrom: searchParams.get("dateFrom")
          ? new Date(searchParams.get("dateFrom")!)
          : new Date(),
        dateTo: searchParams.get("dateTo")
          ? new Date(searchParams.get("dateTo")!)
          : new Date(),
      };

      const data = await stockMovementAPI.getPage(params);
      setStockMovements(data?.items ?? []);
      setTotalCount(data?.totalCount || 0);
    } catch (err: any) {
      setError(`ErrorID: ${err.response?.data?.traceId ?? ""}`);
      console.error(err);
    } finally {
      setLoading(false);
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
            <Typography variant="h4">Stock Movement</Typography>
            <Typography variant="body2" color="text.secondary">
              List of stock movement
            </Typography>
          </Box>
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
                {/* Location */}
                <Autocomplete
                  options={locations}
                  value={selectedLocation}
                  onChange={(_, value) => setSelectedLocation(value)}
                  getOptionLabel={(option) => option.locationName}
                  renderInput={(params) => (
                    <TextField {...params} label="Location" size="small" />
                  )}
                />

                <TextField
                  type="date"
                  label="From"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={dateFrom ? dateFrom.toISOString().split("T")[0] : ""}
                  onChange={(e) =>
                    setDateFrom(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                <TextField
                  type="date"
                  label="To"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={dateTo ? dateTo.toISOString().split("T")[0] : ""}
                  onChange={(e) =>
                    setDateTo(e.target.value ? new Date(e.target.value) : null)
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
            {/* Location */}
            <Autocomplete
              options={locations}
              value={selectedLocation}
              onChange={(_, value) => setSelectedLocation(value)}
              getOptionLabel={(option) => option.locationName}
              renderInput={(params) => (
                <TextField {...params} label="Location" size="small" />
              )}
            />

            {/* Date From */}
            <TextField
              type="date"
              label="From"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={dateFrom ? dateFrom.toISOString().split("T")[0] : ""}
              onChange={(e) =>
                setDateFrom(e.target.value ? new Date(e.target.value) : null)
              }
            />

            {/* Date To */}
            <TextField
              type="date"
              label="To"
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              value={dateTo ? dateTo.toISOString().split("T")[0] : ""}
              onChange={(e) =>
                setDateTo(e.target.value ? new Date(e.target.value) : null)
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
            placeholder="Search Product Code or Name..."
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
              setSelectedLocation(null);
              setDateFrom(new Date());
              setDateTo(new Date());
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
              <Typography>Loading stock information...</Typography>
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
                      <TableCell>Movement Date</TableCell>
                      <TableCell>Transaction No</TableCell>
                      <TableCell>Product Name</TableCell>
                      <TableCell>Qty</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {stockMovements.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          No stock movements found
                        </TableCell>
                      </TableRow>
                    ) : (
                      stockMovements.map((sm) => (
                        <TableRow key={sm.movementID} hover>
                          <TableCell>
                            {new Date(sm.movementDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{sm.transactionNo}</TableCell>
                          <TableCell>{sm.productName}</TableCell>
                          <TableCell>{sm.qty}</TableCell>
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
                      loadStockMovements();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {stockMovements.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No stock movements found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {stockMovements.map((sm) => (
                      <Card
                        key={sm.movementID}
                        sx={{
                          borderRadius: 3,
                          boxShadow: 2,
                        }}
                      >
                        <CardContent>
                          <Typography fontWeight={600}>
                            {sm.productName}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {sm.transactionNo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {new Date(sm.movementDate).toLocaleDateString()}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 2 }}
                          >
                            Qty: {sm.qty}
                          </Typography>
                        </CardContent>
                      </Card>
                    ))}
                  </Stack>
                )}
              </>
            )}
          </>
        )}
      </Paper>
    </Container>
  );
}

export default StockMovementPage;
