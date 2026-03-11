import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Role } from "../../../types/master/index";
import { roleAPI } from "../../../services/master/api";
import { usePermissions } from "../../../hooks/usePermissions";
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
  Chip,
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
  Visibility,
} from "@mui/icons-material";

type SortField = "roleName" | "status";
type SortDirection = "asc" | "desc";

function RoleList() {
  const navigate = useNavigate();
  const { canView, canAdd, canUpdate } = usePermissions();
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("roleName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Check permissions - Only UserManagement module
  const hasViewPermission = canView("UserManagement");
  const hasAddPermission = canAdd("UserManagement");
  const hasUpdatePermission = canUpdate("UserManagement");

  useEffect(() => {
    loadRoles();
  }, []);
  useEffect(() => {
    let filtered = roles;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((r) =>
        r.roleName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Apply status filter
    if (statusFilter === "active") {
      filtered = filtered.filter((r) => r.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((r) => !r.isActive);
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "roleName") {
        compareResult = a.roleName.localeCompare(b.roleName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredRoles(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, roles]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadRoles = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await roleAPI.getAll(true);
      setRoles(data);
      setFilteredRoles(data);
    } catch (err) {
      setError(
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to load roles",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate("/roles/create");
  };

  const handleEdit = (role: Role) => {
    navigate(`/roles/edit/${role.roleID}`);
  };

  const handleToggleActive = async (role: Role) => {
    if (!hasUpdatePermission) {
      setError("You don't have permission to update roles");
      return;
    }

    const action = role.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this role?`)) return;

    try {
      await roleAPI.toggleStatus(role.roleID);
      setError("");
      await loadRoles();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      // Handle specific error status codes
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Role name already exists";
        setError(errorMessage);
      } else if (error.response?.status === 404) {
        setError("Role not found");
      } else if (error.response?.status === 403) {
        setError(
          "Access denied. You don't have permission to perform this action.",
        );
      } else {
        setError(error.response?.data?.message || `Failed to ${action} role`);
      }
    }
  };

  // Show error if no view permission
  if (!hasViewPermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to view roles. Please contact your
            administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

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
            Role Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Role
            </Button>
          )}
        </Toolbar>
        {error && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
            {error}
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
            placeholder="Search by role name..."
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
                        active={sortField === "roleName"}
                        direction={
                          sortField === "roleName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("roleName")}
                      >
                        Role Name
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
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRoles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No roles found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRoles.map((role) => (
                      <TableRow key={role.roleID} hover>
                        <TableCell>{role.roleName}</TableCell>
                        <TableCell>{role.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={role.isActive ? "Active" : "Inactive"}
                            color={role.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                          <Tooltip title="View Details">
                            <IconButton
                              color="info"
                              onClick={() => navigate(`/roles/${role.roleID}`)}
                              size="small"
                            >
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                                {hasUpdatePermission && (
                          <>
                            <Tooltip title="Edit Role">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(role)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={role.isActive ? "Deactivate" : "Activate"}
                            >
                              <IconButton
                                color={role.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(role)}
                                size="small"
                              >
                                {role.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )}
                              </IconButton>
                            </Tooltip>
                            </>
                                )}
                            </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredRoles.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No roles found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredRoles.map((role) => (
                    <Card key={role.roleID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6">{role.roleName}</Typography>
                          <Chip
                            label={role.isActive ? "Active" : "Inactive"}
                            color={role.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        {role.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {role.description}
                          </Typography>
                        )}
                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                          <Button
                            variant="outlined"
                            size="small"
                            color="info"
                            startIcon={<Visibility />}
                            onClick={() => navigate(`/roles/${role.roleID}`)}
                            fullWidth
                          >
                            View
                          </Button>
                                  {hasUpdatePermission && (
                            <>
                            <Button
                           variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(role)}
                              fullWidth
                            >
                              Edit
                            </Button>

                            <Button
                              variant="outlined"
                              color={role.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                role.isActive ? <BlockIcon /> : <ActivateIcon />
                              }
                              onClick={() => handleToggleActive(role)}
                              fullWidth
                            >
                              {role.isActive ? "Deactivate" : "Activate"}
                                          </Button>
                                          </>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          </>
        )}
      </Paper>
    </Container>
  );
}

export default RoleList;
