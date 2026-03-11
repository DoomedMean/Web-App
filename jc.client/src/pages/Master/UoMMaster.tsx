import { useState, useEffect } from "react";
import type { UoM } from "../../types/master/index";
import { uomAPI } from "../../services/master/api";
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

type SortField = "uomCode" | "uomName" | "status";
type SortDirection = "asc" | "desc";

function UoMMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");
  const [uoms, setUoms] = useState<UoM[]>([]);
  const [filteredUoms, setFilteredUoms] = useState<UoM[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("uomCode");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [success, setSuccess] = useState("");
  const [editingUoM, setEditingUoM] = useState<UoM | null>(null);
  const [formData, setFormData] = useState({
    uomCode: "",
    uomName: "",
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
    loadUoMs();
  }, []);
  useEffect(() => {
    let filtered = uoms;

    if (searchTerm) {
      filtered = filtered.filter(
        (uom) =>
          uom.uomCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          uom.uomName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((uom) => uom.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((uom) => !uom.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "uomCode") {
        compareResult = a.uomCode.localeCompare(b.uomCode);
      } else if (sortField === "uomName") {
        compareResult = a.uomName.localeCompare(b.uomName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredUoms(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, uoms]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadUoMs = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await uomAPI.getAll(true);
      setUoms(data);
      setFilteredUoms(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(error.response?.data?.message || "Failed to load UoMs");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingUoM(null);
    setFormData({
      uomCode: "",
      uomName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (uom: UoM) => {
    setEditingUoM(uom);
    setFormData({
      uomCode: uom.uomCode,
      uomName: uom.uomName,
      description: uom.description || "",
      isActive: uom.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (uom: UoM) => {
    const action = uom.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this UoM?`)) return;

    try {
      await uomAPI.toggleStatus(uom.uomID);
      setSuccess(`UoM ${action}d successfully`);
      setPageError("");
      await loadUoMs();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "UoM code already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("UoM not found");
      } else {
        setPageError(
          error.response?.data?.message || `Failed to ${action} UoM`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess("");
    try {
      if (editingUoM?.uomID) {
        await uomAPI.update(editingUoM.uomID, formData);
        setSuccess("UoM updated successfully");
      } else {
        await uomAPI.create(formData);
        setSuccess("UoM added successfully");
      }
      setShowModal(false);
      await loadUoMs();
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
            error.response?.data?.message || "UoM code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("UoM code not found");
        } else {
          setModalError(error.response?.data?.message || "Failed to save UoM");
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
            UoM Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create UoM
            </Button>
          )}
        </Toolbar>
        {pageError && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
            {pageError}
          </Alert>
        )}
        {success && (
          <Alert
            severity="success"
            sx={{ mt: 2, mb: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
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
                        active={sortField === "uomCode"}
                        direction={
                          sortField === "uomCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("uomCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "uomName"}
                        direction={
                          sortField === "uomName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("uomName")}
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
                  {filteredUoms.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No UoMs found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUoms.map((uom) => (
                      <TableRow key={uom.uomID} hover>
                        <TableCell>{uom.uomCode}</TableCell>
                        <TableCell>{uom.uomName}</TableCell>
                        <TableCell>{uom.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={uom.isActive ? "Active" : "Inactive"}
                            color={uom.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Tooltip title="Edit UoM">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(uom)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={uom.isActive ? "Deactivate" : "Activate"}
                            >
                              <IconButton
                                color={uom.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(uom)}
                                size="small"
                              >
                                {uom.isActive ? (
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
              {filteredUoms.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No UoMs found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredUoms.map((uom) => (
                    <Card key={uom.uomID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6">{uom.uomCode}</Typography>
                          <Chip
                            label={uom.isActive ? "Active" : "Inactive"}
                            color={uom.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          {uom.uomName}
                        </Typography>
                        {uom.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {uom.description}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(uom)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={uom.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                uom.isActive ? <BlockIcon /> : <ActivateIcon />
                              }
                              onClick={() => handleToggleActive(uom)}
                              fullWidth
                            >
                              {uom.isActive ? "Deactivate" : "Activate"}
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
        <DialogTitle>{editingUoM ? "Edit UoM" : "Create UoM"}</DialogTitle>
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
                value={formData.uomCode}
                onChange={(e) =>
                  setFormData({ ...formData, uomCode: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    pattern: ".*\\S.*",
                    title: "Code cannot be empty",
                    maxLength: 10,
                  },
                }}
              />
              <TextField
                label="Name"
                value={formData.uomName}
                onChange={(e) =>
                  setFormData({ ...formData, uomName: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 30,
                  },
                }}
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
                slotProps={{
                  htmlInput: {
                    maxLength: 255,
                  },
                }}
              />

              {/* Show isActive toggle only when creating new UoM */}
              {!editingUoM && (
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
              {editingUoM ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default UoMMaster;
