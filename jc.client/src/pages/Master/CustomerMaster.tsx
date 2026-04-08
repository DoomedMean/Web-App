import { useState, useEffect } from "react";
import type { Customer } from "../../types/master/index";
import { customerAPI } from "../../services/master/api";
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
  Divider,
  InputAdornment,
} from "@mui/material";
import {
  Edit as EditIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Description as DescriptionIcon,
  Close as CloseIcon,
  PersonAdd as PersonAddIcon,
  PeopleAlt as PeopleAltIcon,
  PersonOff as PersonOffIcon,
} from "@mui/icons-material";

type SortField = "customerCode" | "customerName" | "status";
type SortDirection = "asc" | "desc";

function CustomerMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("customerName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    customerName: "",
    customerCode: "",
    email: "",
    address: "",
    phoneNumber: "",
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
    loadCustomers();
  }, []);
  useEffect(() => {
    let filtered = customers;

    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.customerCode.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((c) => c.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((c) => !c.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "customerName") {
        compareResult = a.customerName.localeCompare(b.customerName);
      } else if (sortField === "customerCode") {
        compareResult = a.customerCode.localeCompare(b.customerCode);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredCustomers(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, customers]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadCustomers = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await customerAPI.getAll(true);
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(error.response?.data?.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCustomer(null);
    setFormData({
      customerName: "",
      customerCode: "",
      email: "",
      address: "",
      phoneNumber: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      customerName: customer.customerName,
      customerCode: customer.customerCode,
      email: customer.email || "",
      address: customer.address || "",
      phoneNumber: customer.phoneNumber || "",
      description: customer.description || "",
      isActive: customer.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (customer: Customer) => {
    const action = customer.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this customer?`)) return;

    try {
      await customerAPI.toggleStatus(customer.customerID);
      setPageError("");
      await loadCustomers();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Customer name already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("Customer not found");
      } else {
        setPageError(
          error.response?.data?.message || `Failed to ${action} customer`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const customerData = {
        ...formData,
        updatedBy: user.userName || "system",
      };
      if (editingCustomer?.customerID) {
        await customerAPI.update(editingCustomer.customerID, customerData);
      } else {
        await customerAPI.create(customerData);
      }
      setShowModal(false);
      await loadCustomers();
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
            error.response?.data?.message || "Customer code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Customer not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save customer",
          );
        }
      } else {
        setModalError(
          "Unexpected error occurred. Please contact IT Administrator.",
        );
      }
    }
  };

  const activeCount = customers.filter((c) => c.isActive).length;
  const inactiveCount = customers.filter((c) => !c.isActive).length;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        {/* Header */}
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
          <Box sx={{ flex: { sm: 1 } }}>
            <Typography variant="h4" component="h1" fontWeight={700}>
              Customer Master
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Manage and monitor all customer records
            </Typography>
          </Box>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<PersonAddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Add Customer
            </Button>
          )}
        </Toolbar>

        {/* Summary Stats */}
        <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: "center", p: "12px !important" }}>
                <PeopleAltIcon sx={{ color: "primary.main" }} />
                <Typography variant="h5" fontWeight={700}>
                  {customers.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: 1 }}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: "center", p: "12px !important" }}>
                <ActivateIcon sx={{ color: "success.main" }} />
                <Typography variant="h5" fontWeight={700} color="success.main">
                  {activeCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Active
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: 1 }}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: "center", p: "12px !important" }}>
                <PersonOffIcon sx={{ color: "text.disabled" }} />
                <Typography variant="h5" fontWeight={700} color="text.disabled">
                  {inactiveCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Inactive
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {pageError && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => setPageError("")}
          >
            {pageError}
          </Alert>
        )}

        {/* Search & Filter */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 2,
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
                endAdornment: searchTerm ? (
                  <IconButton size="small" onClick={() => setSearchTerm("")}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                ) : null,
              },
            }}
            sx={{ flex: 1 }}
          />
          <FormControl sx={{ minWidth: 150 }} size="small">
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

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Showing {filteredCustomers.length} of {customers.length} customers
        </Typography>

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
              <Typography>Loading customers...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* Desktop Table */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "action.hover" }}>
                    <TableCell sx={{ fontWeight: 700 }}>
                      <TableSortLabel
                        active={sortField === "customerCode"}
                        direction={
                          sortField === "customerCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("customerCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      <TableSortLabel
                        active={sortField === "customerName"}
                        direction={
                          sortField === "customerName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("customerName")}
                      >
                        Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Address</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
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
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Actions
                      </TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredCustomers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 8 : 7}
                        align="center"
                      >
                        <Box sx={{ py: 4 }}>
                          <PeopleAltIcon
                            sx={{
                              fontSize: 48,
                              color: "action.disabled",
                              mb: 1,
                              display: "block",
                              mx: "auto",
                            }}
                          />
                          <Typography color="text.secondary">
                            No customers found
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCustomers.map((customer) => (
                      <TableRow key={customer.customerID} hover>
                        <TableCell>
                          <Chip
                            label={customer.customerCode}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>
                          {customer.customerName}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {customer.email || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {customer.phoneNumber || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 180 }}>
                          <Tooltip title={customer.address || "-"}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {customer.address || "-"}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 180 }}>
                          <Tooltip title={customer.description || "-"}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {customer.description || "-"}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={customer.isActive ? "Active" : "Inactive"}
                            color={customer.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell
                            align="right"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            <Tooltip title="Edit">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(customer)}
                                size="small"
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={
                                customer.isActive ? "Deactivate" : "Activate"
                              }
                            >
                              <IconButton
                                color={customer.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(customer)}
                                size="small"
                              >
                                {customer.isActive ? (
                                  <BlockIcon fontSize="small" />
                                ) : (
                                  <ActivateIcon fontSize="small" />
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

            {/* Mobile Cards */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredCustomers.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <PeopleAltIcon
                    sx={{ fontSize: 48, color: "action.disabled", mb: 1 }}
                  />
                  <Typography color="text.secondary">
                    No customers found
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {filteredCustomers.map((customer) => (
                    <Card key={customer.customerID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            mb: 1.5,
                          }}
                        >
                          <Box>
                            <Chip
                              label={customer.customerCode}
                              size="small"
                              variant="outlined"
                              sx={{ mb: 0.5 }}
                            />
                            <Typography variant="h6" fontWeight={600}>
                              {customer.customerName}
                            </Typography>
                          </Box>
                          <Chip
                            label={customer.isActive ? "Active" : "Inactive"}
                            color={customer.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Divider sx={{ mb: 1.5 }} />
                        <Stack spacing={0.75} sx={{ mb: 1.5 }}>
                          {customer.email && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <EmailIcon fontSize="small" color="action" />
                              <Typography variant="body2">
                                {customer.email}
                              </Typography>
                            </Box>
                          )}
                          {customer.phoneNumber && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <PhoneIcon fontSize="small" color="action" />
                              <Typography variant="body2">
                                {customer.phoneNumber}
                              </Typography>
                            </Box>
                          )}
                          {customer.address && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <LocationIcon fontSize="small" color="action" />
                              <Typography variant="body2">
                                {customer.address}
                              </Typography>
                            </Box>
                          )}
                          {customer.description && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 1,
                              }}
                            >
                              <DescriptionIcon
                                fontSize="small"
                                color="action"
                                sx={{ mt: 0.2 }}
                              />
                              <Typography variant="body2">
                                {customer.description}
                              </Typography>
                            </Box>
                          )}
                          {!customer.email &&
                            !customer.phoneNumber &&
                            !customer.address &&
                            !customer.description && (
                              <Typography
                                variant="body2"
                                color="text.disabled"
                                fontStyle="italic"
                              >
                                No additional info
                              </Typography>
                            )}
                        </Stack>
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(customer)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={customer.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                customer.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )
                              }
                              onClick={() => handleToggleActive(customer)}
                              fullWidth
                            >
                              {customer.isActive ? "Deactivate" : "Activate"}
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

      {/* Dialog */}
      <Dialog
        open={showModal}
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {editingCustomer ? (
              <EditIcon color="primary" />
            ) : (
              <PersonAddIcon color="primary" />
            )}
            <Typography variant="h6" fontWeight={600}>
              {editingCustomer ? "Edit Customer" : "Add New Customer"}
            </Typography>
          </Box>
        </DialogTitle>
        <Divider />
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ pt: 2 }}>
            {modalError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => setModalError("")}
              >
                {modalError}
              </Alert>
            )}
            <Stack spacing={2.5}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                fontWeight={600}
                sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
              >
                Required Information
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  flexDirection: { xs: "column", sm: "row" },
                }}
              >
                <TextField
                  label="Customer Code"
                  value={formData.customerCode}
                  onChange={(e) =>
                    setFormData({ ...formData, customerCode: e.target.value })
                  }
                  required
                  fullWidth
                  size="small"
                  slotProps={{ htmlInput: { maxLength: 10 } }}
                  helperText="Max 10 characters"
                  sx={{ flex: { sm: "0 0 35%" } }}
                />
                <TextField
                  label="Customer Name"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  required
                  fullWidth
                  size="small"
                  slotProps={{ htmlInput: { maxLength: 255 } }}
                  sx={{ flex: 1 }}
                />
              </Box>

              <Divider />

              <Typography
                variant="subtitle2"
                color="text.secondary"
                fontWeight={600}
                sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
              >
                Contact Information
              </Typography>

              <TextField
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                fullWidth
                size="small"
                slotProps={{
                  htmlInput: { maxLength: 30 },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                label="Phone Number"
                value={formData.phoneNumber}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "");
                  setFormData({ ...formData, phoneNumber: digitsOnly });
                }}
                fullWidth
                size="small"
                slotProps={{
                  htmlInput: { maxLength: 20, inputMode: "numeric" },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                label="Address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                fullWidth
                size="small"
                multiline
                rows={2}
                slotProps={{
                  htmlInput: { maxLength: 255 },
                  input: {
                    startAdornment: (
                      <InputAdornment
                        position="start"
                        sx={{ alignSelf: "flex-start", mt: 1 }}
                      >
                        <LocationIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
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
                size="small"
                slotProps={{
                  htmlInput: { maxLength: 255 },
                  input: {
                    startAdornment: (
                      <InputAdornment
                        position="start"
                        sx={{ alignSelf: "flex-start", mt: 1 }}
                      >
                        <DescriptionIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {!editingCustomer && (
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
                    <Typography variant="body2">
                      Status:{" "}
                      <strong>
                        {formData.isActive ? "Active" : "Inactive"}
                      </strong>
                    </Typography>
                  }
                />
              )}
            </Stack>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
            <Button
              onClick={() => setShowModal(false)}
              variant="outlined"
              color="inherit"
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              {editingCustomer ? "Save Changes" : "Create Customer"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default CustomerMaster;
