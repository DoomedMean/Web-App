import { useState, useEffect } from "react";
import type { User } from "../../types/user/index";
import type { Role } from "../../types/master/index";
import { userAPI, roleAPI } from "../../services/user/api";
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
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Toolbar,
  Card,
  CardContent,
  Stack,
  Tooltip,
  TableSortLabel,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
  Search as SearchIcon,
  VpnKey as ResetPasswordIcon,
} from "@mui/icons-material";
import ResetPasswordModal from "../../components/ResetPasswordModal";

function UserManagement() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("UserManagement");
  const hasAddPermission = canAdd("UserManagement");
  const hasUpdatePermission = canUpdate("UserManagement");

  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("all");
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<string>("all");
  const [sortField, setSortField] = useState<"username" | "role" | "status">(
    "username",
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedUserForReset, setSelectedUserForReset] = useState<User | null>(
    null,
  );
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    UserName: "",
    Password: "",
    RoleID: 0,
    isActive: true,
  });

  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [rolesError, setRolesError] = useState("");

  // Check view permission before rendering
  if (!hasViewPermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to view user management. Please contact
            your administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  useEffect(() => {
    let filtered = [...users];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((u) =>
        u.userName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Filter by role
    if (selectedRoleFilter !== "all") {
      filtered = filtered.filter(
        (u) => String(u.roleID) === selectedRoleFilter,
      );
    }

    // Filter by status
    if (selectedStatusFilter !== "all") {
      filtered = filtered.filter((u) => {
        if (selectedStatusFilter === "active") return u.isActive;
        if (selectedStatusFilter === "inactive") return !u.isActive;
        return true;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      if (sortField === "username") {
        comparison = a.userName.localeCompare(b.userName);
      } else if (sortField === "role") {
        const roleA = a.roleName || `Role ${a.roleID}`;
        const roleB = b.roleName || `Role ${b.roleID}`;
        comparison = roleA.localeCompare(roleB);
      } else if (sortField === "status") {
        comparison = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    setFilteredUsers(filtered);
  }, [
    searchTerm,
    selectedRoleFilter,
    selectedStatusFilter,
    sortField,
    sortDirection,
    users,
  ]);

  // useEffect(() => {
  //   if (!editingUser && roles.length > 0) {
  //     const exists = roles.some((r) => r.roleID === formData.RoleID);
  //     if (!exists) {
  //       setFormData((prev) => ({ ...prev, RoleID: roles[0].roleID }));
  //     }
  //   }
  // }, [roles, editingUser, formData.RoleID]);

  const loadUsers = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await userAPI.getAll(true);
      setUsers(data);
      setFilteredUsers(data);
    } catch (err: any) {
      setPageError(err.response?.data?.message || "Failed to load users");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    setRolesLoading(true);
    setRolesError("");
    try {
      const data = await roleAPI.getAll();
      setRoles(data);
    } catch (err: unknown) {
      setRolesError("Failed to load roles");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setRolesLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({
      UserName: "",
      Password: "",
      RoleID: 0,
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      UserName: user.userName,
      Password: "",
      RoleID: user.roleID,
      isActive: user.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleDelete = async (user: User) => {
    const action = user.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      // Toggle isActive status
      await userAPI.update(user.userID, {
        isActive: !user.isActive,
      });
      setSuccess(`User ${action}d successfully`);
      await loadUsers();
    } catch (err: any) {
      // Handle specific error status codes
      if (err.response?.status === 409) {
        const errorMessage =
          err.response?.data?.message || "Username already exists";
        setPageError(errorMessage);
      } else if (err.response?.status === 404) {
        setPageError("User not found");
      } else {
        setPageError(err.response?.data?.message || `Failed to ${action} user`);
      }
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const handleResetPassword = (user: User) => {
    setSelectedUserForReset(user);
    setShowResetPasswordModal(true);
  };

  const handleResetPasswordSuccess = () => {
    setSuccess(
      `Password reset successfully for ${selectedUserForReset?.userName}`,
    );
    setSelectedUserForReset(null);
  };

  const handleSort = (field: "username" | "role" | "status") => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPageError("");

    try {
      if (!formData.UserName.trim()) {
        setModalError("Username is required");
        return;
      }
      if (!formData.RoleID || formData.RoleID <= 0) {
        setModalError("Role is required");
        return;
      }
      if (!formData.Password && !editingUser) {
        setModalError("Password is required for new users");
        return;
      }

      const userData = {
        ...formData,
      };

      if (editingUser) {
        if (!formData.Password) {
          delete (userData as Partial<typeof userData>).Password;
        }
        await userAPI.update(editingUser.userID, userData);
      } else {
        await userAPI.create(userData);
      }

      setShowModal(false);
      await loadUsers();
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
            error.response?.data?.message || "Username already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("User not found");
        } else {
          setModalError(error.response?.data?.message || "Failed to save user");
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
            User Management
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create User
            </Button>
          )}
        </Toolbar>

        {pageError && (
          <Alert
            severity="error"
            sx={{ mt: 2, mb: 2 }}
            onClose={() => setPageError("")}
          >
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
        {rolesError && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
            {rolesError}
          </Alert>
        )}

        <Box sx={{ mt: 3, mb: 3 }}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              placeholder="Search by username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Filter by Role</InputLabel>
                <Select
                  value={selectedRoleFilter}
                  onChange={(e) => setSelectedRoleFilter(e.target.value)}
                  label="Filter by Role"
                >
                  <MenuItem value="all">All</MenuItem>
                  {roles.map((role) => (
                    <MenuItem key={role.roleID} value={String(role.roleID)}>
                      {role.roleName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Filter by Status</InputLabel>
                <Select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  label="Filter by Status"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Stack>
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
              <Typography>Loading users...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "username"}
                        direction={
                          sortField === "username" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("username")}
                      >
                        Username
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "role"}
                        direction={sortField === "role" ? sortDirection : "asc"}
                        onClick={() => handleSort("role")}
                      >
                        Role
                      </TableSortLabel>
                    </TableCell>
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
                    {(hasAddPermission || hasUpdatePermission) && (
                      <TableCell align="right">Actions</TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 4 : 3}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No users found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.userID} hover>
                        <TableCell>{user.userName}</TableCell>
                        <TableCell>
                          {roles?.find((role) => role.roleID === user.roleID)
                            ?.roleName || `Role ${user.roleID}`}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.isActive ? "Active" : "Inactive"}
                            color={user.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell
                            align="right"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            <Tooltip title="Edit User">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(user)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reset Password">
                              <IconButton
                                color="warning"
                                onClick={() => handleResetPassword(user)}
                                size="small"
                              >
                                <ResetPasswordIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={user.isActive ? "Deactivate" : "Activate"}
                            >
                              <IconButton
                                color={user.isActive ? "error" : "success"}
                                onClick={() => handleDelete(user)}
                                size="small"
                              >
                                {user.isActive ? (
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

            {/* Mobile Card View */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredUsers.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No users found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredUsers.map((user) => (
                    <Card key={user.userID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 2,
                          }}
                        >
                          <Box>
                            <Typography variant="h6">
                              {user.userName}
                            </Typography>
                          </Box>
                          <Chip
                            label={user.isActive ? "Active" : "Inactive"}
                            color={user.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2 }}
                        >
                          Role:{" "}
                          {roles?.find((role) => role.roleID === user.roleID)
                            ?.roleName || `Role ${user.roleID}`}
                        </Typography>
                        {hasUpdatePermission && (
                          <Box
                            sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}
                          >
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(user)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color="warning"
                              size="small"
                              startIcon={<ResetPasswordIcon />}
                              onClick={() => handleResetPassword(user)}
                              fullWidth
                            >
                              Reset
                            </Button>
                            <Button
                              variant="outlined"
                              color={user.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                user.isActive ? <BlockIcon /> : <ActivateIcon />
                              }
                              onClick={() => handleDelete(user)}
                              fullWidth
                            >
                              {user.isActive ? "Deactivate" : "Activate"}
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

      {/* Edit/Create User Modal */}
      <Dialog
        open={showModal}
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{editingUser ? "Edit User" : "Create User"}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            {modalError && (
              <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                {modalError}
              </Alert>
            )}
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Username"
                value={formData.UserName}
                onChange={(e) =>
                  setFormData({ ...formData, UserName: e.target.value })
                }
                required
              />

              {!editingUser && (
                <TextField
                  fullWidth
                  label={
                    editingUser
                      ? "Password (leave blank to keep current)"
                      : "Password"
                  }
                  type="password"
                  value={formData.Password}
                  onChange={(e) =>
                    setFormData({ ...formData, Password: e.target.value })
                  }
                  required={!editingUser}
                />
              )}

              <FormControl fullWidth required>
                <InputLabel>Role</InputLabel>
                <Select
                  value={roles.length > 0 ? String(formData.RoleID) : ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      RoleID: parseInt(e.target.value, 10),
                    })
                  }
                  label="Role"
                >
                  {rolesLoading ? (
                    <MenuItem value="">Loading roles...</MenuItem>
                  ) : roles.length > 0 ? (
                    roles.map((r) => (
                      <MenuItem key={r.roleID} value={String(r.roleID)}>
                        {r.roleName}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem value="" disabled>
                      No roles available
                    </MenuItem>
                  )}
                </Select>
              </FormControl>

              {/* Show isActive only when creating new user */}
              {!editingUser && (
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
              {editingUser ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Reset Password Modal */}
      <ResetPasswordModal
        open={showResetPasswordModal}
        userName={selectedUserForReset?.userName || ""}
        onClose={() => {
          setShowResetPasswordModal(false);
          setSelectedUserForReset(null);
        }}
        onSuccess={handleResetPasswordSuccess}
      />
    </Container>
  );
}

export default UserManagement;
