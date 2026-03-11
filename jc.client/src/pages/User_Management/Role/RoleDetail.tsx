import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { roleAPI, rolePermissionAPI } from "../../../services/master/api";
import type { Role, RolePermission } from "../../../types/user/role.type";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  Divider,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";

function RoleDetail() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("UserManagement");
  const hasAddPermission = canAdd("UserManagement");
  const hasUpdatePermission = canUpdate("UserManagement");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<RolePermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  if (!hasViewPermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to view data. Please contact your
            administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

  useEffect(() => {
    loadRoleDetails();
  }, [id]);

  const loadRoleDetails = async () => {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const [roleData, permissionsData] = await Promise.all([
        roleAPI.getById(parseInt(id)),
        rolePermissionAPI.getByRoleId(parseInt(id)),
      ]);

      setRole(roleData);
      setPermissions(permissionsData);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to load role details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: 300,
            }}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography>Loading role details...</Typography>
            </Stack>
          </Box>
        </Paper>
      </Container>
    );
  }

  if (error || !role) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">{error || "Role not found"}</Alert>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/roles")}
            sx={{ mt: 2 }}
          >
            Back to Roles
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="h4" component="h1">
            Role Details
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Role Information - Simplified */}
        <Stack spacing={3} sx={{ mb: 4 }}>
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              gutterBottom
            >
              Role Name
            </Typography>
            <Typography variant="h5" fontWeight="medium">
              {role.roleName}
            </Typography>
          </Box>

          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              gutterBottom
            >
              Description
            </Typography>
            <Typography variant="body1">{role.description || "-"}</Typography>
          </Box>

          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              gutterBottom
            >
              Status
            </Typography>
            <Chip
              label={role.isActive ? "Active" : "Inactive"}
              color={role.isActive ? "success" : "default"}
              size="medium"
            />
          </Box>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {/* Permissions Table */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Module Permissions
          </Typography>

          {/* Desktop View */}
          <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Module</TableCell>
                  <TableCell align="center">View</TableCell>
                  <TableCell align="center">Add</TableCell>
                  <TableCell align="center">Update</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {permissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <Typography color="text.secondary" sx={{ py: 2 }}>
                        No permissions configured
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  permissions.map((perm) => (
                    <TableRow key={perm.roleID + perm.module}>
                      <TableCell>
                        <Typography fontWeight="medium">
                          {perm.module}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {perm.view ? (
                          <CheckIcon color="success" />
                        ) : (
                          <CancelIcon color="disabled" />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {perm.add ? (
                          <CheckIcon color="success" />
                        ) : (
                          <CancelIcon color="disabled" />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {perm.update ? (
                          <CheckIcon color="success" />
                        ) : (
                          <CancelIcon color="disabled" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Mobile View */}
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            {permissions.length === 0 ? (
              <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                No permissions configured
              </Typography>
            ) : (
              <Stack spacing={2}>
                {permissions.map((perm) => (
                  <Card key={perm.roleID + perm.module} variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {perm.module}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-around",
                          gap: 2,
                        }}
                      >
                        <Box sx={{ textAlign: "center", flex: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            View
                          </Typography>
                          <Box sx={{ mt: 0.5 }}>
                            {perm.view ? (
                              <CheckIcon color="success" />
                            ) : (
                              <CancelIcon color="disabled" />
                            )}
                          </Box>
                        </Box>
                        <Box sx={{ textAlign: "center", flex: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Add
                          </Typography>
                          <Box sx={{ mt: 0.5 }}>
                            {perm.add ? (
                              <CheckIcon color="success" />
                            ) : (
                              <CancelIcon color="disabled" />
                            )}
                          </Box>
                        </Box>
                        <Box sx={{ textAlign: "center", flex: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Update
                          </Typography>
                          <Box sx={{ mt: 0.5 }}>
                            {perm.update ? (
                              <CheckIcon color="success" />
                            ) : (
                              <CancelIcon color="disabled" />
                            )}
                          </Box>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </Box>
        </Box>

        <Stack gap={3} mt={3}>
          {hasAddPermission && (
            <Button
              variant="contained"
              size="large"
              color="primary"
              onClick={() => navigate("/roles/create")}
            >
              Add New
            </Button>
          )}

          {hasUpdatePermission && (
            <Button
              variant="contained"
              size="large"
              color="primary"
              onClick={() => navigate("/roles/edit/" + role.roleID)}
            >
              Edit
            </Button>
          )}

          <Button
            variant="contained"
            size="large"
            color="inherit"
            onClick={() => navigate("/roles")}
          >
            Back to List
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}

export default RoleDetail;
