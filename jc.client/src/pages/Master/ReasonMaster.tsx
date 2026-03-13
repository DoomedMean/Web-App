import { useState, useEffect } from "react";
import type { Reason } from "../../types/master/index";
import { reasonAPI } from "../../services/master/api";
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

type SortField = "reasonCode" | "reasonName" | "status";
type SortDirection = "asc" | "desc";

function ReasonMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [filteredReasons, setFilteredReasons] = useState<Reason[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("reasonCode");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingReason, setEditingReason] = useState<Reason | null>(null);
  const [formData, setFormData] = useState({
    reasonCode: "",
    reasonName: "",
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
    loadReasons();
  }, []);
  useEffect(() => {
    let filtered = reasons;

    if (searchTerm) {
      filtered = filtered.filter(
        (r) =>
          r.reasonCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.reasonName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((r) => r.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((r) => !r.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "reasonCode") {
        compareResult = a.reasonCode.localeCompare(b.reasonCode);
      } else if (sortField === "reasonName") {
        compareResult = a.reasonName.localeCompare(b.reasonName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredReasons(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, reasons]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadReasons = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await reasonAPI.getAll(true);
      setReasons(data);
      setFilteredReasons(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(error.response?.data?.message || "Failed to load reasons");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingReason(null);
    setFormData({
      reasonCode: "",
      reasonName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (reason: Reason) => {
    setEditingReason(reason);
    setFormData({
      reasonCode: reason.reasonCode,
      reasonName: reason.reasonName,
      description: reason.description || "",
      isActive: reason.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (reason: Reason) => {
    const action = reason.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this reason?`)) return;

    try {
      await reasonAPI.toggleStatus(reason.reasonID);
      setPageError("");
      await loadReasons();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Reason code already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("Reason not found");
      } else {
        setPageError(
          error.response?.data?.message || `Failed to ${action} reason`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const reasonData = { ...formData, updatedBy: user.userName || "system" };
      if (editingReason?.reasonID) {
        await reasonAPI.update(editingReason.reasonID, reasonData);
      } else {
        await reasonAPI.create(reasonData);
      }
      setShowModal(false);
      await loadReasons();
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
            error.response?.data?.message || "Reason code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Reason not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save reason",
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
            Reason Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Reason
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
                        active={sortField === "reasonCode"}
                        direction={
                          sortField === "reasonCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("reasonCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "reasonName"}
                        direction={
                          sortField === "reasonName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("reasonName")}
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
                  {filteredReasons.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No reasons found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReasons.map((reason) => (
                      <TableRow key={reason.reasonID} hover>
                        <TableCell>{reason.reasonCode}</TableCell>
                        <TableCell>{reason.reasonName}</TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ maxWidth: 300 }}
                          >
                            {reason.description || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={reason.isActive ? "Active" : "Inactive"}
                            color={reason.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Tooltip title="Edit Reason">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(reason)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={
                                reason.isActive ? "Deactivate" : "Activate"
                              }
                            >
                              <IconButton
                                color={reason.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(reason)}
                                size="small"
                              >
                                {reason.isActive ? (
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
              {filteredReasons.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No reasons found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredReasons.map((reason) => (
                    <Card key={reason.reasonID} variant="outlined">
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
                            {reason.reasonCode}
                          </Typography>
                          <Chip
                            label={reason.isActive ? "Active" : "Inactive"}
                            color={reason.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          {reason.reasonName}
                        </Typography>
                        {reason.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            {reason.description}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(reason)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={reason.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                reason.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )
                              }
                              onClick={() => handleToggleActive(reason)}
                              fullWidth
                            >
                              {reason.isActive ? "Deactivate" : "Activate"}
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
          {editingReason ? "Edit Reason" : "Create Reason"}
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
                value={formData.reasonCode}
                onChange={(e) =>
                  setFormData({ ...formData, reasonCode: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 10,
                  },
                }}
              />
              <TextField
                label="Name"
                value={formData.reasonName}
                onChange={(e) =>
                  setFormData({ ...formData, reasonName: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 100,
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

              {/* Show isActive toggle only when creating new reason */}
              {!editingReason && (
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
              {editingReason ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default ReasonMaster;
