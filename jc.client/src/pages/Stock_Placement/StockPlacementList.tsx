import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type {
  StockPlacement,
  StockPlacementRequest,
  CreateStockPlacement,
  UpdateStockPlacement,
  StockInfo,
} from "../../types/stock/index";
import { stockPlacementAPI } from "../../services/stock/api";
import { locationAPI, binAPI, productAPI } from "../../services/master/api";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from "@mui/material";

import {
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

function StockPlacementList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");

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
  const [stockPlacements, setStockPlacements] = useState<StockPlacement[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any | null>(null);
  const [bins, setBins] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Modal states
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openUpdateModal, setOpenUpdateModal] = useState(false);
  const [selectedStockPlacement, setSelectedStockPlacement] =
    useState<StockPlacement | null>(null);

  // Form states
  const [formData, setFormData] = useState<CreateStockPlacement>({
    binID: 0,
    locationID: 1,
    productID: 0,
    qtyBase: 0,
  });

  const [updateFormData, setUpdateFormData] = useState<UpdateStockPlacement>({
    binID: 0,
    locationID: 1,
    productID: 0,
    qtyBase: 0,
  });

  // Stock info states
  const [createStockInfo, setCreateStockInfo] = useState<StockInfo | null>(
    null,
  );
  const [updateStockInfo, setUpdateStockInfo] = useState<StockInfo | null>(
    null,
  );
  const [loadingStockInfo, setLoadingStockInfo] = useState(false);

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
        const [locationData, binData, productData] = await Promise.all([
          locationAPI.getAll(),
          binAPI.getAll(),
          productAPI.getAll(),
        ]);

        setLocations(locationData);
        setBins(binData);
        setProducts(productData);

        const defaultLocation = locationData.find(
          (loc: any) => loc.locationID === 1,
        );
        if (defaultLocation) {
          setSelectedLocation(defaultLocation);
          setFormData((prev) => ({
            ...prev,
            locationID: defaultLocation.locationID,
          }));
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadFilters();
  }, []);

  useEffect(() => {
    loadStockPlacements();
  }, [searchParams]);

  const handleSearch = () => {
    const params: any = {
      page: 1,
      pageSize,
    };

    if (searchTerm) params.search = searchTerm;
    if (selectedLocation) params.locationID = selectedLocation.locationID;

    setAppliedPageSize(pageSize);
    setPage(1);
    setSearchParams(params);
  };

  const loadStockPlacements = async () => {
    setLoading(true);
    setPageError("");
    try {
      const params: StockPlacementRequest = {
        page: Number(searchParams.get("page") || 1),
        pageSize: Number(searchParams.get("pageSize") || 10),
        searchTerm: searchParams.get("search"),
        binID: searchParams.get("binID")
          ? Number(searchParams.get("binID"))
          : null,
        locationID: searchParams.get("locationID")
          ? Number(searchParams.get("locationID"))
          : null,
      };

      const data = await stockPlacementAPI.getPage(params);
      setStockPlacements(data?.items ?? []);
      setTotalCount(data?.totalCount || 0);
    } catch (err: any) {
      setPageError(`ErrorID: ${err.response?.data?.traceId ?? ""}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setFormData({
      binID: 0,
      locationID: selectedLocation?.locationID || 1,
      productID: 0,
      qtyBase: 0,
    });
    setCreateStockInfo(null);
    setModalError("");
    setOpenCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setOpenCreateModal(false);
    setCreateStockInfo(null);
    setFormData({
      binID: 0,
      locationID: selectedLocation?.locationID || 1,
      productID: 0,
      qtyBase: 0,
    });
  };

  const fetchCreateStockInfo = async (
    locationID: number,
    productID: number,
  ) => {
    if (productID <= 0 || locationID <= 0) return;

    setLoadingStockInfo(true);
    try {
      // For CREATE, don't pass binID so backend counts all existing bins
      const stockInfo = await stockPlacementAPI.getStockInfo(
        locationID,
        productID,
      );
      setCreateStockInfo(stockInfo);
    } catch (err) {
      console.error("Error fetching stock info:", err);
      setCreateStockInfo(null);
    } finally {
      setLoadingStockInfo(false);
    }
  };

  const handleCreateProductChange = (productID: number) => {
    setFormData({ ...formData, productID, qtyBase: 0 });
    if (productID > 0 && formData.locationID > 0) {
      fetchCreateStockInfo(formData.locationID, productID);
    }
  };

  const handleCreateQtyChange = (qty: number) => {
    if (createStockInfo && qty > createStockInfo.available) {
      setFormData({ ...formData, qtyBase: createStockInfo.available });
    } else {
      setFormData({ ...formData, qtyBase: Math.max(0, qty) });
    }
  };

  const handleOpenUpdateModal = (stockPlacement: StockPlacement) => {
    setSelectedStockPlacement(stockPlacement);
    setUpdateFormData({
      binID: stockPlacement.binID,
      locationID: stockPlacement.locationID,
      productID: stockPlacement.productID,
      qtyBase: stockPlacement.qtyBase,
    });
    setUpdateStockInfo(null);
    setModalError("");
    setOpenUpdateModal(true);

    // Fetch stock info for update
    fetchUpdateStockInfo(
      stockPlacement.locationID,
      stockPlacement.productID,
      stockPlacement.binID,
    );
  };

  const handleCloseUpdateModal = () => {
    setOpenUpdateModal(false);
    setSelectedStockPlacement(null);
    setUpdateStockInfo(null);
    setUpdateFormData({
      binID: 0,
      locationID: 1,
      productID: 0,
      qtyBase: 0,
    });
  };

  const fetchUpdateStockInfo = async (
    locationID: number,
    productID: number,
    binID: number,
  ) => {
    if (productID <= 0 || locationID <= 0) return;

    setLoadingStockInfo(true);
    try {
      const stockInfo = await stockPlacementAPI.getStockInfo(
        locationID,
        productID,
        binID,
      );
      setUpdateStockInfo(stockInfo);
    } catch (err) {
      console.error("Error fetching stock info:", err);
      setUpdateStockInfo(null);
    } finally {
      setLoadingStockInfo(false);
    }
  };

  const handleUpdateQtyChange = (qty: number) => {
    if (updateStockInfo) {
      const maxAllowed =
        updateStockInfo.available + updateStockInfo.currentBinStock;
      if (qty > maxAllowed) {
        setUpdateFormData({ ...updateFormData, qtyBase: maxAllowed });
      } else {
        setUpdateFormData({ ...updateFormData, qtyBase: Math.max(0, qty) });
      }
    } else {
      setUpdateFormData({ ...updateFormData, qtyBase: Math.max(0, qty) });
    }
  };

  const handleCreate = async () => {
    try {
      if (
        formData.binID <= 0 ||
        formData.productID <= 0 ||
        formData.qtyBase <= 0
      ) {
        setModalError("Semua field harus diisi dengan benar");
        return;
      }

      const response = await stockPlacementAPI.create(formData);

      if (response.success) {
        setSuccess(response.message);
        handleCloseCreateModal();
        loadStockPlacements();
      } else {
        setModalError(response.message);
      }
    } catch (err: any) {
      // Extract error message from backend
      const errorMessage =
        err.response?.data?.message || err.message || "Terjadi kesalahan";

      // Check if it's a duplicate error
      if (errorMessage.includes("Stock placement sudah ada")) {
        setModalError(errorMessage);
      } else if (errorMessage.includes("Quantity melebihi stock tersedia")) {
        setModalError(errorMessage);
      } else {
        setModalError(`Error: ${errorMessage}`);
      }

      console.error("Create stock placement error:", err);
    }
  };

  const handleUpdate = async () => {
    try {
      if (updateFormData.qtyBase <= 0) {
        setModalError("Quantity must be more than 0");
        return;
      }

      const response = await stockPlacementAPI.update(updateFormData);

      if (response.success) {
        setSuccess(response.message);
        handleCloseUpdateModal();
        loadStockPlacements();
      } else {
        setModalError(response.message);
      }
    } catch (err: any) {
      setModalError(`Error: ${err.response?.data?.message || err.message}`);
      console.error(err);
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
            <Typography variant="h4">Stock Placements</Typography>
            <Typography variant="body2" color="text.secondary">
              List of Product Placement
            </Typography>
          </Box>

          {hasAddPermission && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleOpenCreateModal}
            >
              Add Stock
            </Button>
          )}
        </Toolbar>

        {/* Alerts */}
        {pageError && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => setPageError("")}
          >
            {pageError}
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
              gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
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
              <Typography>Loading Stock Placement...</Typography>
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
                      <TableCell>Bin Name</TableCell>
                      <TableCell>Product Code</TableCell>
                      <TableCell>Product Name</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      {hasUpdatePermission && (
                        <TableCell align="center">Actions</TableCell>
                      )}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {stockPlacements.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={hasUpdatePermission ? 5 : 4}
                          align="center"
                        >
                          No stock placement found
                        </TableCell>
                      </TableRow>
                    ) : (
                      stockPlacements.map((sp) => (
                        <TableRow
                          key={sp.binID + sp.locationID + sp.productID}
                          hover
                        >
                          <TableCell>{sp.binName}</TableCell>
                          <TableCell>{sp.productCode}</TableCell>
                          <TableCell>{sp.productName}</TableCell>
                          <TableCell align="right">
                            {sp.qtyBase.toLocaleString()}
                          </TableCell>
                          {hasUpdatePermission && (
                            <TableCell align="center">
                              <IconButton
                                color="primary"
                                size="small"
                                onClick={() => handleOpenUpdateModal(sp)}
                              >
                                <EditIcon />
                              </IconButton>
                            </TableCell>
                          )}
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
                      loadStockPlacements();
                    }}
                    color="primary"
                  />
                </Box>
              </TableContainer>
            )}

            {/* MOBILE CARDS */}
            {isMobile && (
              <>
                {stockPlacements.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 3,
                      textAlign: "center",
                    }}
                  >
                    No stock placement found
                  </Typography>
                ) : (
                  <Stack spacing={2} sx={{ mt: 2 }}>
                    {stockPlacements.map((sp) => (
                      <Card
                        key={sp.binID + sp.locationID + sp.productID}
                        sx={{
                          borderRadius: 3,
                          boxShadow: 2,
                        }}
                      >
                        <CardContent>
                          <Typography fontWeight={600}>
                            {sp.productName}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {sp.binName}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 2 }}
                          >
                            Stock: {sp.qtyBase}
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

      {/* Create Modal */}
      <Dialog
        open={openCreateModal}
        onClose={handleCloseCreateModal}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Tambah Stock ke Bin
          <IconButton
            onClick={handleCloseCreateModal}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {modalError && (
            <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
              {modalError}
            </Alert>
          )}
          <Stack spacing={3} sx={{ mt: 2 }}>
            {/* Info Box */}
            <Box sx={{ p: 2, bgcolor: "yellow", borderRadius: 1 }}>
              <Typography variant="body2" fontWeight="bold">
                Catatan Penting:
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Jika Product sudah ada di Bin yang sama, sistem akan menolak dan
                menampilkan error. Gunakan tombol <strong>Edit</strong> untuk
                mengubah quantity yang sudah ada.
              </Typography>
            </Box>

            <Autocomplete
              options={locations}
              value={
                locations.find((l) => l.locationID === formData.locationID) ||
                null
              }
              onChange={(_, value) =>
                setFormData({ ...formData, locationID: value?.locationID || 1 })
              }
              getOptionLabel={(option) =>
                `${option.locationCode} - ${option.locationName}`
              }
              renderInput={(params) => (
                <TextField {...params} label="Location *" required />
              )}
            />

            <Autocomplete
              options={bins}
              onChange={(_, value) => {
                setFormData({ ...formData, binID: value?.binID || 0 });
              }}
              getOptionLabel={(option) => option.binName}
              renderInput={(params) => (
                <TextField {...params} label="Bin *" required />
              )}
            />

            <Autocomplete
              options={products}
              onChange={(_, value) =>
                handleCreateProductChange(value?.productID || 0)
              }
              getOptionLabel={(option) =>
                `${option.productCode} - ${option.productName}`
              }
              renderInput={(params) => (
                <TextField {...params} label="Product *" required />
              )}
            />

            {loadingStockInfo && (
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <CircularProgress size={24} />
              </Box>
            )}

            {createStockInfo && (
              <Box sx={{ p: 2, bgcolor: "info.light", borderRadius: 1 }}>
                <Typography variant="body2" color="info.dark">
                  <strong>Total Stock:</strong> {createStockInfo.totalStock}
                </Typography>
                <Typography variant="body2" color="info.dark">
                  <strong>Stock di Semua Bin:</strong>{" "}
                  {createStockInfo.stockInBins}
                </Typography>
                <Typography
                  variant="body2"
                  color="success.dark"
                  fontWeight="bold"
                >
                  <strong>Stock Tersedia:</strong> {createStockInfo.available}
                </Typography>
              </Box>
            )}

            <TextField
              label={`Quantity * ${createStockInfo ? `(Max: ${createStockInfo.available})` : ""}`}
              type="number"
              value={formData.qtyBase || ""}
              onChange={(e) => handleCreateQtyChange(Number(e.target.value))}
              required
              disabled={!createStockInfo || createStockInfo.available <= 0}
              slotProps={{
                htmlInput: {
                  min: 1,
                  max: createStockInfo?.available || undefined,
                },
              }}
              helperText={
                createStockInfo && createStockInfo.available <= 0
                  ? "Tidak ada stock tersedia untuk product ini"
                  : "Otomatis di-set ke max jika melebihi stock tersedia"
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCreateModal}>Batal</Button>
          <Button
            onClick={handleCreate}
            variant="contained"
            disabled={
              !createStockInfo ||
              createStockInfo.available <= 0 ||
              formData.qtyBase <= 0
            }
          >
            Simpan
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update Modal */}
      <Dialog
        open={openUpdateModal}
        onClose={handleCloseUpdateModal}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Update Stock Placement
          <IconButton
            onClick={handleCloseUpdateModal}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {modalError && (
            <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
              {modalError}
            </Alert>
          )}
          <Stack spacing={3} sx={{ mt: 2 }}>
            <TextField
              label="Location"
              value={selectedStockPlacement?.locationName || ""}
              disabled
            />

            <TextField
              label="Bin"
              value={selectedStockPlacement?.binName || ""}
              disabled
            />

            <TextField
              label="Product"
              value={
                `${selectedStockPlacement?.productCode} - ${selectedStockPlacement?.productName}` ||
                ""
              }
              disabled
            />

            {loadingStockInfo && (
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <CircularProgress size={24} />
              </Box>
            )}

            {updateStockInfo && (
              <Box sx={{ p: 2, bgcolor: "info.light", borderRadius: 1 }}>
                <Typography variant="body2" color="info.dark">
                  <strong>Total Stock:</strong> {updateStockInfo.totalStock}
                </Typography>
                <Typography variant="body2" color="info.dark">
                  <strong>Stock di Bin Lain:</strong>{" "}
                  {updateStockInfo.stockInBins}
                </Typography>
                <Typography variant="body2" color="warning.dark">
                  <strong>Stock di Bin Ini:</strong>{" "}
                  {updateStockInfo.currentBinStock}
                </Typography>
                <Typography
                  variant="body2"
                  color="success.dark"
                  fontWeight="bold"
                >
                  <strong>Maksimal untuk Bin Ini:</strong>{" "}
                  {updateStockInfo.available + updateStockInfo.currentBinStock}
                </Typography>
              </Box>
            )}

            <TextField
              label={`Quantity * ${updateStockInfo ? `(Max: ${updateStockInfo.available + updateStockInfo.currentBinStock})` : ""}`}
              type="number"
              value={updateFormData.qtyBase || ""}
              onChange={(e) => handleUpdateQtyChange(Number(e.target.value))}
              required
              disabled={!updateStockInfo}
              slotProps={{
                htmlInput: {
                  min: 0,
                  max: updateStockInfo
                    ? updateStockInfo.available +
                      updateStockInfo.currentBinStock
                    : undefined,
                },
              }}
              helperText="Otomatis di-set ke max jika melebihi stock tersedia"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseUpdateModal}>Batal</Button>
          <Button
            onClick={handleUpdate}
            variant="contained"
            disabled={!updateStockInfo || updateFormData.qtyBase < 0}
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default StockPlacementList;
