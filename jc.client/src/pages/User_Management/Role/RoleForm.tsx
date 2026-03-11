import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Paper,
  Alert,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  FormControlLabel,
  Switch,
  Breadcrumbs,
  Link,
} from "@mui/material";
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
} from "@mui/icons-material";
import { roleAPI } from "../../../services/master/api";
import type { CreateRoleDto, UpdateRoleDto } from "../../../types/master/index";
import { MODULE_LIST } from "../../../types/user/role.type";

interface PermissionState {
  module: string;
  view: boolean;
  add: boolean;
  update: boolean;
}

function RoleForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const { canView, canAdd, canUpdate } = usePermissions();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Check permissions - Only UserManagement module
  const hasViewPermission = canView("UserManagement");
  const hasAddPermission = canAdd("UserManagement");
  const hasUpdatePermission = canUpdate("UserManagement");

  const [formData, setFormData] = useState({
    roleName: "",
    description: "",
    isActive: true,
  });

  const [permissions, setPermissions] = useState<PermissionState[]>(
    MODULE_LIST.map((module) => ({
      module,
      view: false,
      add: false,
      update: false,
    })),
  );

  useEffect(() => {
    if (isEditMode && id) {
      loadRole(parseInt(id));
    }
  }, [id, isEditMode]);

  const loadRole = async (roleId: number) => {
    setLoading(true);
    setError("");
    try {
      const role = await roleAPI.getById(roleId);
      setFormData({
        roleName: role.roleName,
        description: role.description || "",
        isActive: role.isActive,
      });

      // Map existing permissions to state
      if (role.permissions && role.permissions.length > 0) {
        const permMap = new Map(role.permissions.map((p) => [p.module, p]));

        setPermissions(
          MODULE_LIST.map((module) => {
            const existing = permMap.get(module);
            return {
              module,
              view: existing?.view || false,
              add: existing?.add || false,
              update: existing?.update || false,
            };
          }),
        );
      }
    } catch (err) {
      setError(
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to load role",
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (
    module: string,
    field: "view" | "add" | "update",
    checked: boolean,
  ) => {
    setPermissions((prev) =>
      prev.map((p) => (p.module === module ? { ...p, [field]: checked } : p)),
    );
  };

  const handleSelectAll = (field: "view" | "add" | "update") => {
    const allChecked = permissions.every((p) => p[field]);
    setPermissions((prev) => prev.map((p) => ({ ...p, [field]: !allChecked })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (isEditMode && id) {
        const updateData: UpdateRoleDto = {
          roleID: parseInt(id),
          roleName: formData.roleName,
          description: formData.description,
          isActive: formData.isActive,
          permissions: permissions.map((p) => ({
            module: p.module,
            view: p.view,
            add: p.add,
            update: p.update,
          })),
        };
        await roleAPI.update(parseInt(id), updateData);
      } else {
        const createData: CreateRoleDto = {
          roleName: formData.roleName,
          description: formData.description,
          isActive: formData.isActive,
          permissions: permissions.map((p) => ({
            module: p.module,
            view: p.view,
            add: p.add,
            update: p.update,
          })),
        };
        await roleAPI.create(createData);
      }

      navigate("/roles");
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        setError(error.response?.data?.message || "Role name already exists");
      } else {
        setError(
          error.response?.data?.message ||
            `Failed to ${isEditMode ? "update" : "create"} role`,
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const getModuleDisplayName = (module: string): string => {
    // Convert PascalCase to readable format
    return module.replace(/([A-Z])/g, " $1").trim();
  };

  // Check permissions before rendering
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

  if (isEditMode && !hasUpdatePermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to edit roles. Please contact your
            administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

  if (!isEditMode && !hasAddPermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to create roles. Please contact your
            administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 400,
          }}
        >
          <Stack alignItems="center" spacing={2}>
            <CircularProgress />
            <Typography>Loading role...</Typography>
          </Stack>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 2 }}>
          <Link
            underline="hover"
            color="inherit"
            onClick={() => navigate("/roles")}
            sx={{ cursor: "pointer" }}
          >
            Role Master
          </Link>
          <Typography color="text.primary">
            {isEditMode ? "Edit Role" : "Create Role"}
          </Typography>
        </Breadcrumbs>

        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            mb: 3,
            gap: 2,
          }}
        >
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/roles")}
          >
            Back
          </Button>
          <Typography variant="h4" component="h1">
            {isEditMode ? "Edit Role" : "Create New Role"}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing={4}>
            {/* Basic Information */}
            <Box>
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Role Name"
                  value={formData.roleName}
                  onChange={(e) =>
                    setFormData({ ...formData, roleName: e.target.value })
                  }
                  required
                  placeholder="e.g., ADMIN, MANAGER, STAFF"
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
                  placeholder="Brief description of this role"
                />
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
                  label={
                    <Box>
                      <Typography variant="body1">
                        {formData.isActive ? "Active" : "Inactive"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formData.isActive
                          ? "Role is active and can be assigned to users"
                          : "Role is inactive and cannot be assigned"}
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </Box>

            {/* Permissions */}
            <Box>
              <Typography variant="h6" gutterBottom>
                Module Permissions
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Select which modules this role can access and what actions they
                can perform.
              </Typography>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <strong>Module</strong>
                      </TableCell>
                      <TableCell align="center">
                        <Box>
                          <strong>View</strong>
                          <br />
                          <Button
                            size="small"
                            onClick={() => handleSelectAll("view")}
                          >
                            Select All
                          </Button>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box>
                          <strong>Add</strong>
                          <br />
                          <Button
                            size="small"
                            onClick={() => handleSelectAll("add")}
                          >
                            Select All
                          </Button>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box>
                          <strong>Update</strong>
                          <br />
                          <Button
                            size="small"
                            onClick={() => handleSelectAll("update")}
                          >
                            Select All
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {permissions.map((perm) => (
                      <TableRow key={perm.module} hover>
                        <TableCell>
                          <Typography variant="body2">
                            {getModuleDisplayName(perm.module)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Checkbox
                            checked={perm.view}
                            onChange={(e) =>
                              handlePermissionChange(
                                perm.module,
                                "view",
                                e.target.checked,
                              )
                            }
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Checkbox
                            checked={perm.add}
                            onChange={(e) =>
                              handlePermissionChange(
                                perm.module,
                                "add",
                                e.target.checked,
                              )
                            }
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Checkbox
                            checked={perm.update}
                            onChange={(e) =>
                              handlePermissionChange(
                                perm.module,
                                "update",
                                e.target.checked,
                              )
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
              <Button
                variant="outlined"
                onClick={() => navigate("/roles")}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={
                  saving ? <CircularProgress size={20} /> : <SaveIcon />
                }
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : isEditMode
                    ? "Update Role"
                    : "Create Role"}
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}

export default RoleForm;
