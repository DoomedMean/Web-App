import { useState, useEffect } from "react";
import type { Bin, Location } from "../../types/master/index";
import { binAPI, locationAPI } from "../../services/master/api";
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
  Autocomplete,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
} from "@mui/icons-material";

type SortField = "locationName" | "binName" | "status";
type SortDirection = "asc" | "desc";

function BinMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");
  const [bins, setBins] = useState<Bin[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [filteredBins, setFilteredBins] = useState<Bin[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("binName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingBin, setEditingBin] = useState<Bin | null>(null);
  const [formData, setFormData] = useState({
    locationID: 0,
    binName: "",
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
    loadBins();
    loadLocations();
  }, []);
  useEffect(() => {
    let filtered = bins;

    if (searchTerm) {
      filtered = filtered.filter((r) =>
        r.binName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((r) => r.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((r) => !r.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "binName") {
        compareResult = a.binName.localeCompare(b.binName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      } else if (sortField === "locationName") {
        compareResult = a.locationName.localeCompare(b.locationName);
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredBins(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, bins]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadBins = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await binAPI.getAll(true);
      setBins(data);
      setFilteredBins(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(error.response?.data?.message || "Failed to load bins");
    } finally {
      setLoading(false);
    }
  };

  const loadLocations = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await locationAPI.getAll(true);
      setLocations(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(error.response?.data?.message || "Failed to load locations");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingBin(null);
    setFormData({
      locationID: 1,
      binName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (bin: Bin) => {
    setEditingBin(bin);
    setFormData({
      locationID: bin.locationID,
      binName: bin.binName,
      description: bin.description || "",
      isActive: bin.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (bin: Bin) => {
    const action = bin.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this bin?`)) return;

    try {
      await binAPI.toggleStatus(bin.binID);
      setPageError("");
      await loadBins();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Bin name already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("Bin not found");
      } else {
        setPageError(
          error.response?.data?.message || `Failed to ${action} bin`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.locationID) {
      setModalError("Location is required");
      return;
    }

    if (!formData.binName.trim()) {
      setModalError("Bin Name is required");
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const binData = { ...formData, updatedBy: user.userName || "system" };
      if (editingBin?.binID) {
        await binAPI.update(editingBin.binID, binData);
      } else {
        await binAPI.create(binData);
      }
      setShowModal(false);
      await loadBins();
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
            error.response?.data?.message || "Bin name already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Bin not found");
        } else {
          setModalError(error.response?.data?.message || "Failed to save bin");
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
            Bin Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Bin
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
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              },
            }}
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
                        active={sortField === "locationName"}
                        direction={
                          sortField === "locationName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("locationName")}
                      >
                        Location
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "binName"}
                        direction={
                          sortField === "binName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("binName")}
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
                  {filteredBins.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No bins found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBins.map((bin) => (
                      <TableRow key={bin.binID} hover>
                        <TableCell>{bin.locationName}</TableCell>
                        <TableCell>{bin.binName}</TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ maxWidth: 300 }}
                          >
                            {bin.description || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={bin.isActive ? "Active" : "Inactive"}
                            color={bin.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Tooltip title="Edit Bin">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(bin)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={bin.isActive ? "Deactivate" : "Activate"}
                            >
                              <IconButton
                                color={bin.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(bin)}
                                size="small"
                              >
                                {bin.isActive ? (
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
              {filteredBins.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No bins found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredBins.map((bin) => (
                    <Card key={bin.binID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6">{bin.binName}</Typography>
                          <Chip
                            label={bin.isActive ? "Active" : "Inactive"}
                            color={bin.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          {bin.locationName}
                        </Typography>
                        {bin.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            {bin.description}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(bin)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={bin.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                bin.isActive ? <BlockIcon /> : <ActivateIcon />
                              }
                              onClick={() => handleToggleActive(bin)}
                              fullWidth
                            >
                              {bin.isActive ? "Deactivate" : "Activate"}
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
        <DialogTitle>{editingBin ? "Edit Bin" : "Create Bin"}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            {modalError && (
              <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                {modalError}
              </Alert>
            )}
            <Stack spacing={3}>
              <Autocomplete
                options={locations}
                value={
                  locations.find((l) => l.locationID === formData.locationID) ||
                  null
                }
                getOptionLabel={(o) => o.locationName}
                onChange={(_, v) =>
                  setFormData({ ...formData, locationID: v?.locationID || 0 })
                }
                renderInput={(p) => <TextField {...p} label="Location" />}
              />
              <TextField
                label="Name"
                value={formData.binName}
                onChange={(e) =>
                  setFormData({ ...formData, binName: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 50,
                  },
                }}
              />
              <TextField
                label="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                fullWidth
                multiline
                rows={3}
                slotProps={{
                  htmlInput: {
                    maxLength: 255,
                  },
                }}
              />

              {/* Show isActive toggle only when creating new bin */}
              {!editingBin && (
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
              {editingBin ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default BinMaster;
