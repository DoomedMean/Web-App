import { useState, useEffect } from "react";
import type { Supplier } from "../../types/master/index";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  CircularProgress,
  Toolbar,
  Card,
  CardContent,
  Stack,
  Chip,
  FormControlLabel,
  Switch,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TableSortLabel,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
} from "@mui/icons-material";

type SortField = "supplierCode" | "supplierName" | "status";
type SortDirection = "asc" | "desc";

function SupplierMaster() {
  // Permission hooks
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("supplierCode");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState({
    supplierCode: "",
    supplierName: "",
    description: "",
    isActive: true,
  });

  // Permission check - early return if no view permission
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
    loadSuppliers();
  }, []);
  useEffect(() => {
    let filtered = suppliers;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.supplierCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.supplierName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Apply status filter
    if (statusFilter === "active") {
      filtered = filtered.filter((s) => s.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((s) => !s.isActive);
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "supplierCode") {
        compareResult = a.supplierCode.localeCompare(b.supplierCode);
      } else if (sortField === "supplierName") {
        compareResult = a.supplierName.localeCompare(b.supplierName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredSuppliers(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, suppliers]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadSuppliers = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await supplierAPI.getAll(true);
      setSuppliers(data);
      setFilteredSuppliers(data);
    } catch (err: any) {
      setPageError(err.response?.data?.message || "Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingSupplier(null);
    setFormData({
      supplierCode: "",
      supplierName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      supplierCode: supplier.supplierCode,
      supplierName: supplier.supplierName,
      description: supplier.description || "",
      isActive: supplier.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (supplier: Supplier) => {
    const action = supplier.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this supplier?`)) return;

    try {
      await supplierAPI.toggleStatus(supplier.supplierID);
      setPageError("");
      await loadSuppliers();
    } catch (err: any) {
      // Handle specific error status codes
      if (err.response?.status === 409) {
        const errorMessage =
          err.response?.data?.message || "Supplier code or name already exists";
        setPageError(errorMessage);
      } else if (err.response?.status === 404) {
        setPageError("Supplier not found");
      } else {
        setPageError(
          err.response?.data?.message || `Failed to ${action} supplier`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const supplierData = {
        ...formData,
        updatedBy: user.userName || "system",
      };
      if (editingSupplier?.supplierID) {
        await supplierAPI.update(editingSupplier.supplierID, supplierData);
      } else {
        await supplierAPI.create(supplierData);
      }
      setShowModal(false);
      await loadSuppliers();
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.status === 400) {
          const validationErrors = error.response?.data?.errors as
            | Record<string, string[]>
            | undefined;
          if (validationErrors) {
            const firstError =
              validationErrors && Object.values(validationErrors).length > 0
                ? Object.values(validationErrors)[0][0]
                : "Invalid input data";
            setModalError(firstError || "Invalid input data");
          } else {
            setModalError(error.response?.data?.message || "Bad request");
          }
        } else if (error.response?.status === 409) {
          const errorMessage =
            error.response?.data?.message || "Supplier code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Supplier not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save supplier",
          );
        }
      } else {
        setModalError(
          "Unexpected error occurred. Please contact IT Administrator.",
        );
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Toolbar
          sx={{
            pl: 0,
            pr: 0,
            mb: 2,
            gap: 2,
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
          }}
        >
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>
            Supplier Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Supplier
            </Button>
          )}
        </Toolbar>
        {pageError && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
            {pageError}
          </Alert>
        )}

        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 3,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ mr: 1, color: "action.active" }} />
              ),
            }}
            sx={{ flex: 1 }}
          />

          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "inactive")
              }
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: 200,
            }}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography>Loading...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "supplierCode"}
                        direction={
                          sortField === "supplierCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("supplierCode")}
                      >
                        Supplier Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "supplierName"}
                        direction={
                          sortField === "supplierName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("supplierName")}
                      >
                        Supplier Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "status"}
                        direction={
                          sortField === "status" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("status")}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    {hasUpdatePermission && (
                      <TableCell align="right">Actions</TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredSuppliers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No suppliers found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSuppliers.map((supplier) => (
                      <TableRow key={supplier.supplierID} hover>
                        <TableCell>{supplier.supplierCode}</TableCell>
                        <TableCell>{supplier.supplierName}</TableCell>
                        <TableCell>{supplier.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={supplier.isActive ? "Active" : "Inactive"}
                            color={supplier.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell
                            align="right"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            <Tooltip title="Edit Supplier">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(supplier)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={
                                supplier.isActive ? "Deactivate" : "Activate"
                              }
                            >
                              <IconButton
                                color={supplier.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(supplier)}
                                size="small"
                              >
                                {supplier.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )}
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredSuppliers.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No suppliers found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredSuppliers.map((supplier) => (
                    <Card key={supplier.supplierID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 1,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {supplier.supplierCode}
                            </Typography>
                            <Typography variant="h6">
                              {supplier.supplierName}
                            </Typography>
                          </Box>
                          <Chip
                            label={supplier.isActive ? "Active" : "Inactive"}
                            color={supplier.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        {supplier.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {supplier.description}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(supplier)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={supplier.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                supplier.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )
                              }
                              onClick={() => handleToggleActive(supplier)}
                              fullWidth
                            >
                              {supplier.isActive ? "Deactivate" : "Activate"}
                            </Button>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          </>
        )}
      </Paper>
      <Dialog
        open={showModal}
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingSupplier ? "Edit Supplier" : "Create Supplier"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          {modalError && (
            <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
              {modalError}
            </Alert>
          )}
          <DialogContent>
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Supplier Code"
                value={formData.supplierCode}
                onChange={(e) =>
                  setFormData({ ...formData, supplierCode: e.target.value })
                }
                required
              />
              <TextField
                fullWidth
                label="Supplier Name"
                value={formData.supplierName}
                onChange={(e) =>
                  setFormData({ ...formData, supplierName: e.target.value })
                }
                required
              />
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              {/* Show isActive only when creating new supplier */}
              {!editingSupplier && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({ ...formData, isActive: e.target.checked })
                      }
                      color="primary"
                    />
                  }
                  label={formData.isActive ? "Active" : "Inactive"}
                />
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingSupplier ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default SupplierMaster;
