import { useState, useEffect } from "react";
import type { ReturnType } from "../../types/master/index";
import { returnTypeAPI } from "../../services/master/api";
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

type SortField = "returnTypeCode" | "returnTypeName" | "status";
type SortDirection = "asc" | "desc";

function ReturnTypeMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");
  const [returnTypes, setReturnTypes] = useState<ReturnType[]>([]);
  const [filteredReturnTypes, setFilteredReturnTypes] = useState<ReturnType[]>(
    [],
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>();
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingReturnType, setEditingReturnType] = useState<ReturnType | null>(
    null,
  );
  const [formData, setFormData] = useState({
    returnTypeCode: "",
    returnTypeName: "",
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
    loadReturnTypes();
  }, []);
  useEffect(() => {
    let filtered = returnTypes;

    if (searchTerm) {
      filtered = filtered.filter((c) =>
        c.returnTypeName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((c) => c.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((c) => !c.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "returnTypeCode") {
        compareResult = a.returnTypeCode.localeCompare(b.returnTypeCode);
      } else if (sortField === "returnTypeName") {
        compareResult = a.returnTypeName.localeCompare(b.returnTypeName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredReturnTypes(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, returnTypes]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadReturnTypes = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await returnTypeAPI.getAll(true);
      setReturnTypes(data);
      setFilteredReturnTypes(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(
        error.response?.data?.message || "Failed to load return types",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingReturnType(null);
    setFormData({
      returnTypeCode: "",
      returnTypeName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (returnType: ReturnType) => {
    setEditingReturnType(returnType);
    setFormData({
      returnTypeCode: returnType.returnTypeCode,
      returnTypeName: returnType.returnTypeName,
      description: returnType.description || "",
      isActive: returnType.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (returnType: ReturnType) => {
    const action = returnType.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this return type?`))
      return;

    try {
      await returnTypeAPI.toggleStatus(returnType.returnTypeID);
      setPageError("");
      await loadReturnTypes();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Return type name already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("Return type not found");
      } else {
        setPageError(
          error.response?.data?.message || `Failed to ${action} return type`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const returnTypeData = {
        ...formData,
        updatedBy: user.userName || "system",
      };
      if (editingReturnType?.returnTypeID) {
        await returnTypeAPI.update(
          editingReturnType.returnTypeID,
          returnTypeData,
        );
      } else {
        await returnTypeAPI.create(returnTypeData);
      }
      setShowModal(false);
      await loadReturnTypes();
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
            error.response?.data?.message || "Return type code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Return type not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save return type",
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
            Return Type Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Return Type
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
                        active={sortField === "returnTypeCode"}
                        direction={
                          sortField === "returnTypeCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("returnTypeCode")}
                      >
                        Return Type Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "returnTypeName"}
                        direction={
                          sortField === "returnTypeName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("returnTypeName")}
                      >
                        Return Type Name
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
                  {filteredReturnTypes.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No return types found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReturnTypes.map((returnType) => (
                      <TableRow key={returnType.returnTypeID} hover>
                        <TableCell>{returnType.returnTypeCode}</TableCell>
                        <TableCell>{returnType.returnTypeName}</TableCell>
                        <TableCell>{returnType.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={returnType.isActive ? "Active" : "Inactive"}
                            color={returnType.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Tooltip title="Edit Return Type">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(returnType)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={
                                returnType.isActive ? "Deactivate" : "Activate"
                              }
                            >
                              <IconButton
                                color={
                                  returnType.isActive ? "error" : "success"
                                }
                                onClick={() => handleToggleActive(returnType)}
                                size="small"
                              >
                                {returnType.isActive ? (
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
              {filteredReturnTypes.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No return types found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredReturnTypes.map((returnType) => (
                    <Card key={returnType.returnTypeID} variant="outlined">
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
                            {returnType.returnTypeName}
                          </Typography>
                          <Chip
                            label={returnType.isActive ? "Active" : "Inactive"}
                            color={returnType.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        {returnType.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {returnType.description}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(returnType)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={returnType.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                returnType.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )
                              }
                              onClick={() => handleToggleActive(returnType)}
                              fullWidth
                            >
                              {returnType.isActive ? "Deactivate" : "Activate"}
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
          {editingReturnType ? "Edit Return Type" : "Create Return Type"}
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
                label="Return Type Code"
                value={formData.returnTypeCode}
                onChange={(e) =>
                  setFormData({ ...formData, returnTypeCode: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 255,
                  },
                }}
              />
              <TextField
                label="Return Type Name"
                value={formData.returnTypeName}
                onChange={(e) =>
                  setFormData({ ...formData, returnTypeName: e.target.value })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 255,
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

              {/* Show isActive toggle only when creating new return type */}
              {!editingReturnType && (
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
              {editingReturnType ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default ReturnTypeMaster;
