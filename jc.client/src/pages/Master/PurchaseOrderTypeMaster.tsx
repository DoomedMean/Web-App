import { useState, useEffect } from "react";
import type { PurchaseOrderType } from "../../types/master/index";
import { purchaseOrderTypeAPI } from "../../services/master/api";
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
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TableSortLabel,
  FormControlLabel,
  Switch,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
} from "@mui/icons-material";

type SortField = "purchaseOrderTypeCode" | "purchaseOrderTypeName" | "status";
type SortDirection = "asc" | "desc";

function PurchaseOrderTypeMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");
  const [purchaseOrderTypes, setPurchaseOrderTypes] = useState<
    PurchaseOrderType[]
  >([]);
  const [filteredPurchaseOrderTypes, setFilteredPurchaseOrderTypes] = useState<
    PurchaseOrderType[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>(
    "purchaseOrderTypeCode",
  );
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPurchaseOrderType, setEditingPurchaseOrderType] =
    useState<PurchaseOrderType | null>(null);
  const [formData, setFormData] = useState({
    purchaseOrderTypeCode: "",
    purchaseOrderTypeName: "",
    description: "",
    isActive: true,
  });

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
    loadPurchaseOrderTypes();
  }, []);
  useEffect(() => {
    let filtered = purchaseOrderTypes;

    if (searchTerm) {
      filtered = filtered.filter(
        (pot) =>
          pot.purchaseOrderTypeCode
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          pot.purchaseOrderTypeName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((pot) => pot.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((pot) => !pot.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "purchaseOrderTypeCode") {
        compareResult = a.purchaseOrderTypeCode.localeCompare(
          b.purchaseOrderTypeCode,
        );
      } else if (sortField === "purchaseOrderTypeName") {
        compareResult = a.purchaseOrderTypeName.localeCompare(
          b.purchaseOrderTypeName,
        );
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredPurchaseOrderTypes(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, purchaseOrderTypes]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadPurchaseOrderTypes = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await purchaseOrderTypeAPI.getAll(true);
      setPurchaseOrderTypes(data);
      setFilteredPurchaseOrderTypes(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(
        error.response?.data?.message || "Failed to load purchase order types",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingPurchaseOrderType(null);
    setFormData({
      purchaseOrderTypeCode: "",
      purchaseOrderTypeName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (purchaseOrderType: PurchaseOrderType) => {
    setEditingPurchaseOrderType(purchaseOrderType);
    setFormData({
      purchaseOrderTypeCode: purchaseOrderType.purchaseOrderTypeCode,
      purchaseOrderTypeName: purchaseOrderType.purchaseOrderTypeName,
      description: purchaseOrderType.description || "",
      isActive: purchaseOrderType.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (purchaseOrderType: PurchaseOrderType) => {
    const action = purchaseOrderType.isActive ? "deactivate" : "activate";
    if (
      !confirm(`Are you sure you want to ${action} this purchase order type?`)
    )
      return;

    try {
      await purchaseOrderTypeAPI.toggleStatus(
        purchaseOrderType.purchaseOrderTypeID,
      );
      setPageError("");
      await loadPurchaseOrderTypes();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message ||
          "Purchase order type code already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("Purchase order type not found");
      } else {
        setPageError(
          error.response?.data?.message ||
            `Failed to ${action} purchase order type`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPurchaseOrderType?.purchaseOrderTypeID) {
        await purchaseOrderTypeAPI.update(
          editingPurchaseOrderType.purchaseOrderTypeID,
          formData,
        );
      } else {
        await purchaseOrderTypeAPI.create(formData);
      }
      setShowModal(false);
      await loadPurchaseOrderTypes();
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
            error.response?.data?.message ||
            "Purchase order type code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Purchase order type not found");
        } else {
          setModalError(
            error.response?.data?.message ||
              "Failed to save purchase order type",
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
            Purchase Order Type Master
          </Typography>

          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Purchase Order Type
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
            slotProps={{
              input: {
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              },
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
              <MenuItem value="inactive">InActive</MenuItem>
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
                        active={sortField === "purchaseOrderTypeCode"}
                        direction={
                          sortField === "purchaseOrderTypeCode"
                            ? sortDirection
                            : "asc"
                        }
                        onClick={() => handleSort("purchaseOrderTypeCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "purchaseOrderTypeName"}
                        direction={
                          sortField === "purchaseOrderTypeName"
                            ? sortDirection
                            : "asc"
                        }
                        onClick={() => handleSort("purchaseOrderTypeName")}
                      >
                        Name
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
                  {filteredPurchaseOrderTypes.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No purchase order types found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPurchaseOrderTypes.map((pot) => (
                      <TableRow key={pot.purchaseOrderTypeID} hover>
                        <TableCell>{pot.purchaseOrderTypeCode}</TableCell>
                        <TableCell>{pot.purchaseOrderTypeName}</TableCell>
                        <TableCell>{pot.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={pot.isActive ? "Active" : "Inactive"}
                            color={pot.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Tooltip title="Edit Purchase Order Type">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(pot)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={pot.isActive ? "Deactivate" : "Activate"}
                            >
                              <IconButton
                                color={pot.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(pot)}
                                size="small"
                              >
                                {pot.isActive ? (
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
              {filteredPurchaseOrderTypes.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No purchase order types found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredPurchaseOrderTypes.map((pot) => (
                    <Card key={pot.purchaseOrderTypeID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6">
                            {pot.purchaseOrderTypeCode}
                          </Typography>
                          <Chip
                            label={pot.isActive ? "Active" : "Inactive"}
                            color={pot.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          {pot.purchaseOrderTypeName}
                        </Typography>
                        {pot.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {pot.description}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(pot)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={pot.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                pot.isActive ? <BlockIcon /> : <ActivateIcon />
                              }
                              onClick={() => handleToggleActive(pot)}
                              fullWidth
                            >
                              {pot.isActive ? "Deactivate" : "Activate"}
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
          {editingPurchaseOrderType
            ? "Edit Purchase Order Type"
            : "Create Purchase Order Type"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            {modalError && (
              <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                {modalError}
              </Alert>
            )}
            <Stack spacing={3}>
              <TextField
                label="Code"
                value={formData.purchaseOrderTypeCode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    purchaseOrderTypeCode: e.target.value,
                  })
                }
                required
                fullWidth
                inputProps={{ maxLength: 10 }}
              />
              <TextField
                label="Name"
                value={formData.purchaseOrderTypeName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    purchaseOrderTypeName: e.target.value,
                  })
                }
                required
                fullWidth
                inputProps={{ maxLength: 20 }}
              />
              <TextField
                label="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                multiline
                rows={3}
                fullWidth
                inputProps={{ maxLength: 255 }}
              />

              {/* Show isActive toggle only when creating new purchase order type */}
              {!editingPurchaseOrderType && (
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
              {editingPurchaseOrderType ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default PurchaseOrderTypeMaster;
