import { useState, useEffect } from "react";
import type { Category } from "../../types/master/index";
import { categoryAPI } from "../../services/master/api";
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
  TableSortLabel,
  FormControlLabel,
  Switch,
  InputLabel,
  Select,
  MenuItem,
  FormControl,
  Chip,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
  Upload as UploadIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";
import { showNotification } from "../../utils/notifications";
import { excelAPI } from "../../services/shared.api";
import { downloadFile } from "../../utils/Excel";

type SortField = "categoryCode" | "categoryName" | "status";
type SortDirection = "asc" | "desc";

function CategoryMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");

  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>("categoryCode");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    categoryCode: "",
    categoryName: "",
    description: "",
    isActive: true,
  });
  const [showBulkUploadDialog, setShowBulkUploadDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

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
    loadCategories();
  }, []);
  useEffect(() => {
    let filtered = categories;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.categoryCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.categoryName.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((category) => category.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((category) => !category.isActive);
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "categoryCode") {
        compareResult = a.categoryCode.localeCompare(b.categoryCode);
      } else if (sortField === "categoryName") {
        compareResult = a.categoryName.localeCompare(b.categoryName);
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredCategories(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, categories]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadCategories = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await categoryAPI.getAll(true);
      setCategories(data);
      setFilteredCategories(data);
    } catch (err) {
      setPageError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setFormData({
      categoryCode: "",
      categoryName: "",
      description: "",
      isActive: true,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      categoryCode: category.categoryCode,
      categoryName: category.categoryName,
      description: category.description || "",
      isActive: category.isActive,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleToggleActive = async (category: Category) => {
    const action = category.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this category?`)) return;

    try {
      await categoryAPI.toggleStatus(category.categoryID);
      setSuccess(`Category ${action}d successfully`);
      setPageError("");
      await loadCategories();
    } catch (err) {
      const error = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (error.response?.status === 409) {
        const errorMessage =
          error.response?.data?.message || "Category code already exists";
        setPageError(errorMessage);
      } else if (error.response?.status === 404) {
        setPageError("Category not found");
      } else {
        setPageError(
          error.response?.data?.message || `Failed to ${action} category`,
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess("");

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const categoryData = {
        ...formData,
        updatedBy: user.userName || "system",
      };
      if (editingCategory?.categoryID) {
        await categoryAPI.update(editingCategory.categoryID, categoryData);
        setSuccess("Category updated successfully");
      } else {
        await categoryAPI.create(categoryData);
        setSuccess("Category added successfully");
      }
      setShowModal(false);
      await loadCategories();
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
            error.response?.data?.message || "Category code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Category code not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save category",
          );
        }
      } else {
        setModalError(
          "Unexpected error occurred. Please contact IT Administrator.",
        );
      }
    }
  };

  const handleBulkUpload = () => {
    setShowBulkUploadDialog(true);
    setSelectedFile(null);
    setUploadError("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedExtensions = [".xlsx", ".xls"];
      const extension = file.name
        .substring(file.name.lastIndexOf("."))
        .toLowerCase();

      if (!allowedExtensions.includes(extension)) {
        setUploadError("Only Excel files (.xlsx, .xls) are allowed");
        setSelectedFile(null);
        return;
      }

      setSelectedFile(file);
      setUploadError("");
    }
  };

  const handleBulkUploadSubmit = async () => {
    if (!selectedFile) {
      setUploadError("Please select a file");
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      const result = await categoryAPI.bulkUpdate(selectedFile);
      setSuccess(result.message || "Bulk update completed successfully");
      setShowBulkUploadDialog(false);
      setSelectedFile(null);
      await loadCategories();
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.status === 400) {
          setUploadError(
            error.response?.data?.message || "Invalid file format",
          );
        } else {
          setUploadError(
            error.response?.data?.message || "Failed to upload file",
          );
        }
      } else {
        setUploadError(
          "Unexpected error occurred. Please contact IT Administrator.",
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await excelAPI.getTemplate();
      downloadFile(response);
    } catch (err: any) {
      showNotification({
        title: "Template Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to download template"}`,
        type: "error",
        allowDismiss: false,
      });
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
            Category Master
          </Typography>
          {hasAddPermission && (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              {hasUpdatePermission && (
                <>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={downloadTemplate}
                    sx={{ width: { xs: "100%", sm: "auto" } }}
                  >
                    Download Template
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    onClick={handleBulkUpload}
                    sx={{ width: { xs: "100%", sm: "auto" } }}
                  >
                    Bulk Update
                  </Button>
                </>
              )}
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreate}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                Create Category
              </Button>
            </Stack>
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
            mt: 3,
            mb: 3,
            display: "flex",
            gap: 2,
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
                        active={sortField === "categoryCode"}
                        direction={
                          sortField === "categoryCode" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("categoryCode")}
                      >
                        Category Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "categoryName"}
                        direction={
                          sortField === "categoryName" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("categoryName")}
                      >
                        Category Name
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
                  {filteredCategories.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 5 : 4}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No categories found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCategories.map((category) => (
                      <TableRow key={category.categoryID} hover>
                        <TableCell>{category.categoryCode}</TableCell>
                        <TableCell>{category.categoryName}</TableCell>
                        <TableCell align="justify">
                          {category.description || "-"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={category.isActive ? "Active" : "Inactive"}
                            color={category.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Stack
                              direction="row"
                              spacing={1}
                              justifyContent="flex-end"
                            >
                              <Tooltip title="Edit Category">
                                <IconButton
                                  color="primary"
                                  onClick={() => handleEdit(category)}
                                  size="small"
                                >
                                  <EditIcon />
                                </IconButton>
                              </Tooltip>

                              <Tooltip
                                title={
                                  category.isActive ? "Deactivate" : "Activate"
                                }
                              >
                                <IconButton
                                  color={
                                    category.isActive ? "error" : "success"
                                  }
                                  onClick={() => handleToggleActive(category)}
                                  size="small"
                                >
                                  {category.isActive ? (
                                    <BlockIcon />
                                  ) : (
                                    <ActivateIcon />
                                  )}
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredCategories.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No categories found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredCategories.map((category) => (
                    <Card key={category.categoryID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 2,
                          }}
                        >
                          <Typography variant="caption" color="text.secondary">
                            {category.categoryCode}
                          </Typography>
                          <Chip
                            label={category.isActive ? "Active" : "Inactive"}
                            color={category.isActive ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="h6">
                          {category.categoryName}
                        </Typography>
                        {category.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            align="justify"
                            sx={{ mt: 0.5, mb: 2 }}
                          >
                            {category.description || "-"}
                          </Typography>
                        )}
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(category)}
                              fullWidth
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color={category.isActive ? "error" : "success"}
                              size="small"
                              startIcon={
                                category.isActive ? (
                                  <BlockIcon />
                                ) : (
                                  <ActivateIcon />
                                )
                              }
                              onClick={() => handleToggleActive(category)}
                              fullWidth
                            >
                              {category.isActive ? "Deactivate" : "Activate"}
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
          {editingCategory ? "Edit Category" : "Create Category"}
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
                fullWidth
                label="Category Code"
                value={formData.categoryCode}
                onChange={(e) =>
                  setFormData({ ...formData, categoryCode: e.target.value })
                }
                required
                slotProps={{
                  htmlInput: {
                    pattern: ".*\\S.*",
                    title: "Code cannot be empty",
                    maxLength: 10,
                  },
                }}
              />
              <TextField
                fullWidth
                label="Category Name"
                value={formData.categoryName}
                onChange={(e) =>
                  setFormData({ ...formData, categoryName: e.target.value })
                }
                required
                slotProps={{
                  htmlInput: {
                    maxLength: 100,
                  },
                }}
              />
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                multiline
                slotProps={{
                  htmlInput: {
                    maxLength: 255,
                  },
                }}
                rows={3}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                  />
                }
                label="Active"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingCategory ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Bulk Upload Dialog */}
      <Dialog
        open={showBulkUploadDialog}
        onClose={() => setShowBulkUploadDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Bulk Update Categories
          <IconButton
            aria-label="close"
            onClick={() => setShowBulkUploadDialog(false)}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          )}
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Upload an Template Excel file or an Excel file (.xlsx or .xls)
              containing Category data. The file should have a sheet named
              "Category" with columns:
            </Typography>
            <Box sx={{ pl: 2 }}>
              <Typography variant="body2" component="ul" sx={{ m: 0 }}>
                <li>Category Code (Column 1)</li>
                <li>Category Name (Column 2)</li>
                <li>Description (Column 3)</li>
                <li>Is Active (Column 4) - 1 for active, 0 for inactive</li>
              </Typography>
            </Box>
            <Box>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                startIcon={<UploadIcon />}
              >
                {selectedFile ? selectedFile.name : "Select File"}
                <input
                  type="file"
                  hidden
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                />
              </Button>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setShowBulkUploadDialog(false)}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleBulkUploadSubmit}
            variant="contained"
            disabled={!selectedFile || uploading}
            startIcon={
              uploading ? <CircularProgress size={20} /> : <UploadIcon />
            }
          >
            {uploading ? "Uploading..." : "Upload"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default CategoryMaster;
