import { useState, useEffect } from "react";
import type { ItemCondition } from "../../types/master/index";
import { itemConditionAPI } from "../../services/master/api";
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

type SortField = "itemConditionCode" | "itemConditionName" | "status";
type SortDirection = "asc" | "desc";

function ItemConditionMaster() {
  const [itemConditions, setItemConditions] = useState<ItemCondition[]>([]);
  const [filteredItemConditions, setFilteredItemConditions] = useState<
    ItemCondition[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortField, setSortField] = useState<SortField>("itemConditionCode");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingItemCondition, setEditingItemCondition] =
    useState<ItemCondition | null>(null);
  const [formData, setFormData] = useState({
    itemConditionCode: "",
    itemConditionName: "",
    description: "",
    isActive: true,
  });

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = currentUser.roleID === 1;

  useEffect(() => {
    loadItemConditions();
  }, []);
  useEffect(() => {
    let filtered = itemConditions;

    if (searchTerm) {
      filtered = filtered.filter(
        (ic) =>
          ic.itemConditionCode
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          ic.itemConditionName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((ic) => ic.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((ic) => !ic.isActive);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "itemConditionCode") {
        compareResult = a.itemConditionCode.localeCompare(b.itemConditionCode);
      } else if (sortField === "itemConditionName") {
        compareResult = a.itemConditionName.localeCompare(b.itemConditionName);
      } else if (sortField === "status") {
        compareResult = a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredItemConditions(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, itemConditions]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadItemConditions = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await itemConditionAPI.getAll(true);
      setItemConditions(data);
      setFilteredItemConditions(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(
        error.response?.data?.message || "Failed to load item conditions",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingItemCondition(null);
    setFormData({
      itemConditionCode: "",
      itemConditionName: "",
      description: "",
      isActive: true,
    });
    setShowModal(true);
  };

  const handleEdit = (itemCondition: ItemCondition) => {
    setEditingItemCondition(itemCondition);
    setFormData({
      itemConditionCode: itemCondition.itemConditionCode,
      itemConditionName: itemCondition.itemConditionName,
      description: itemCondition.description || "",
      isActive: itemCondition.isActive,
    });
    setShowModal(true);
  };

  const handleToggleActive = async (itemCondition: ItemCondition) => {
    const action = itemCondition.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this item condition?`))
      return;

    try {
      await itemConditionAPI.update(itemCondition.itemConditionID, {
        itemConditionCode: itemCondition.itemConditionCode,
        itemConditionName: itemCondition.itemConditionName,
        description: itemCondition.description,
        isActive: !itemCondition.isActive,
      });
      setError("");
      await loadItemConditions();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Item condition code already exists";
        setError(errorMessage);
      } else if (error.response?.status === 404) {
        setError("Item condition not found");
      } else {
        setError(
          error.response?.data?.message || `Failed to ${action} item condition`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const itemConditionData = {
        ...formData,
        updatedBy: user.userName || "system",
      };
      if (editingItemCondition?.itemConditionID) {
        await itemConditionAPI.update(
          editingItemCondition.itemConditionID,
          itemConditionData,
        );
      } else {
        await itemConditionAPI.create(itemConditionData);
      }
      setShowModal(false);
      await loadItemConditions();
    } catch {
      setError("Failed to save item condition");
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
            Item Condition Master
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Create Item Condition
          </Button>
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
            placeholder="Search by code or name..."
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
                        active={sortField === "itemConditionCode"}
                        direction={
                          sortField === "itemConditionCode"
                            ? sortDirection
                            : "asc"
                        }
                        onClick={() => handleSort("itemConditionCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "itemConditionName"}
                        direction={
                          sortField === "itemConditionName"
                            ? sortDirection
                            : "asc"
                        }
                        onClick={() => handleSort("itemConditionName")}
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
                    {isAdmin && <TableCell align="right">Actions</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItemConditions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={isAdmin ? 5 : 4} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No item conditions found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItemConditions.map((ic) => (
                      <TableRow key={ic.itemConditionID} hover>
                        <TableCell>{ic.itemConditionCode}</TableCell>
                        <TableCell>{ic.itemConditionName}</TableCell>
                        <TableCell>{ic.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={ic.isActive ? "Active" : "Inactive"}
                            color={ic.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {isAdmin && (
                          <TableCell align="right">
                            <Tooltip title="Edit Item Condition">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(ic)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip
                              title={ic.isActive ? "Deactivate" : "Activate"}
                            >
                              <IconButton
                                color={ic.isActive ? "error" : "success"}
                                onClick={() => handleToggleActive(ic)}
                                size="small"
                              >
                                {ic.isActive ? <BlockIcon /> : <ActivateIcon />}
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
              {filteredItemConditions.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No item conditions found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredItemConditions.map((ic) => (
                    <Card key={ic.itemConditionID} variant="outlined">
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
                            {ic.itemConditionCode}
                          </Typography>
                          <Chip
                            label={ic.isActive ? "Active" : "Inactive"}
                            color={ic.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          {ic.itemConditionName}
                        </Typography>
                        {ic.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {ic.description}
                          </Typography>
                        )}
                        {isAdmin && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(ic)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={ic.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                ic.isActive ? <BlockIcon /> : <ActivateIcon />
                              }
                              onClick={() => handleToggleActive(ic)}
                              fullWidth
                            >
                              {ic.isActive ? "Deactivate" : "Activate"}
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
          {editingItemCondition
            ? "Edit Item Condition"
            : "Create Item Condition"}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField
                label="Code"
                value={formData.itemConditionCode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    itemConditionCode: e.target.value,
                  })
                }
                required
                fullWidth
                inputProps={{ maxLength: 10 }}
              />
              <TextField
                label="Name"
                value={formData.itemConditionName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    itemConditionName: e.target.value,
                  })
                }
                required
                fullWidth
                inputProps={{ maxLength: 100 }}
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
                inputProps={{ maxLength: 255 }}
              />

              {/* Show isActive toggle only when creating new item condition */}
              {!editingItemCondition && (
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
              {editingItemCondition ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default ItemConditionMaster;
