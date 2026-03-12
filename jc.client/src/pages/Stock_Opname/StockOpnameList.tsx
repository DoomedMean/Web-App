import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { StockOpname, StockOpnameRequest } from "../../types/stock/index";
import { stockOpnameAPI } from "../../services/stock/api";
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

function StockOpnameList() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Permission checks
  const { canView, canAdd } = usePermissions();
  const hasViewPermission = canView("StockOpname");
  const hasAddPermission = canAdd("StockOpname");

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
  const [stockOpnames, setStockOpnames] = useState<StockOpname[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any | null>(null);

  const [dateFrom, setDateFrom] = useState<Date | null>(
    searchParams.get("dateFrom")
      ? new Date(searchParams.get("dateFrom")!)
      : null,
  );
  const [dateTo, setDateTo] = useState<Date | null>(
    searchParams.get("dateTo") ? new Date(searchParams.get("dateTo")!) : null,
  );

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
    loadStockOpnames();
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

  const loadStockOpnames = async () => {
    setLoading(true);
    setError("");
    try {
      const params: StockOpnameRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search"),
        locationID: searchParams.get("locationID")
          ? Number(searchParams.get("locationID"))
          : null,
        dateFrom: searchParams.get("dateFrom")
          ? new Date(searchParams.get("dateFrom")!)
          : null,
        dateTo: searchParams.get("dateTo")
          ? new Date(searchParams.get("dateTo")!)
          : null,
      };

      const data = await stockOpnameAPI.getPage(params);
      setStockOpnames(data?.items ?? []);
      setTotalCount(data?.totalCount || 0);
    } catch (err: any) {
      setError(`ErrorID: ${err.response?.data?.traceId ?? ""}`);
      console.error(err);
    } finally {
      setLoading(false);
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
            <Typography variant="h4">Stock Opnames</Typography>
            <Typography variant="body2" color="text.secondary">
              List & manage stock opnames
            </Typography>
          </Box>

          {!isMobile && hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth={isMobile}
              onClick={() => navigate("/stock-opnames/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create New Stock Opname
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
                  label="Date From"
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={dateFrom ? dateFrom.toISOString().split("T")[0] : ""}
                  onChange={(e) =>
                    setDateFrom(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />

                {/* Date To */}
                <TextField
                  type="date"
                  label="Date To"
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
              label="Date From"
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
              label="Date To"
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
              setSelectedLocation(null);
              setDateFrom(null);
              setDateTo(null);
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
              <Typography>Loading Stock Opnames...</Typography>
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
                      <TableCell>STO Number</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {stockOpnames.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No stock opnames found
                        </TableCell>
                      </TableRow>
                    ) : (
                      stockOpnames.map((so) => (
                        <TableRow key={so.stockOpnameID} hover>
                          <TableCell>{so.stockOpnameNo}</TableCell>
                          <TableCell>{so.locationName}</TableCell>
                          <TableCell>
                            {so.createdAt
                              ? new Date(so.createdAt).toLocaleDateString(
                                  "id-ID",
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  },
                                )
                              : "-"}
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              color="primary"
                              onClick={() =>
                                navigate(`/stock-opnames/${so.stockOpnameID}`)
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
                      loadStockOpnames();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {stockOpnames.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No stock opnames found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {stockOpnames.map((so) => (
                      <Card
                        key={so.stockOpnameID}
                        sx={{
                          borderRadius: 3,
                          boxShadow: 2,
                        }}
                      >
                        <CardContent>
                          <Typography fontWeight={600}>
                            {so.stockOpnameNo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {so.locationName}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {so.createdAt
                              ? new Date(so.createdAt).toLocaleDateString(
                                  "id-ID",
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  },
                                )
                              : "-"}
                          </Typography>

                          <Button
                            fullWidth
                            color="primary"
                            variant="outlined"
                            startIcon={<Visibility />}
                            onClick={() =>
                              navigate(`/stock-opnames/${so.stockOpnameID}`)
                            }
                          >
                            View Detail
                          </Button>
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
            onClick={() => navigate("/stock-opnames/create")}
          >
            <AddIcon />
          </Fab>
        )}
      </Paper>
    </Container>
  );
}

export default StockOpnameList;
