import { useState, useEffect } from "react";
import type { TransactionType } from "../../types/master/index";
import { transactionTypeAPI } from "../../services/master/api";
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
  TableSortLabel,
  FormControlLabel,
  Switch,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
} from "@mui/icons-material";

type SortField = "transactionTypeCode" | "transactionTypeName" | "AffectStock";
type SortDirection = "asc" | "desc";

function TransactionTypeMaster() {
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("MasterData");
  const hasAddPermission = canAdd("MasterData");
  const hasUpdatePermission = canUpdate("MasterData");
  const [transactionTypes, setTransactionTypes] = useState<TransactionType[]>(
    [],
  );
  const [filteredTransactionTypes, setFilteredTransactionTypes] = useState<
    TransactionType[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "yes" | "no">("all");
  const [sortField, setSortField] = useState<SortField>("transactionTypeName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTransactionType, setEditingTransactionType] =
    useState<TransactionType | null>(null);
  const [formData, setFormData] = useState({
    transactionTypeCode: "",
    transactionTypeName: "",
    description: "",
    affectStock: false,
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
    loadTransactionTypes();
  }, []);
  useEffect(() => {
    let filtered = transactionTypes;

    if (searchTerm) {
      filtered = filtered.filter(
        (tt) =>
          tt.transactionTypeCode
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          tt.transactionTypeName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter === "yes") {
      filtered = filtered.filter((uom) => uom.affectStock);
    } else if (statusFilter === "no") {
      filtered = filtered.filter((uom) => !uom.affectStock);
    }

    filtered = [...filtered].sort((a, b) => {
      let compareResult = 0;

      if (sortField === "transactionTypeCode") {
        compareResult = a.transactionTypeCode.localeCompare(
          b.transactionTypeCode,
        );
      } else if (sortField === "transactionTypeName") {
        compareResult = a.transactionTypeName.localeCompare(
          b.transactionTypeName,
        );
      } else if (sortField === "AffectStock") {
        compareResult =
          a.affectStock === b.affectStock ? 0 : a.affectStock ? -1 : 1;
      }

      return sortDirection === "asc" ? compareResult : -compareResult;
    });

    setFilteredTransactionTypes(filtered);
  }, [searchTerm, statusFilter, sortField, sortDirection, transactionTypes]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const loadTransactionTypes = async () => {
    setLoading(true);
    setPageError("");
    try {
      const data = await transactionTypeAPI.getAll(true);
      setTransactionTypes(data);
      setFilteredTransactionTypes(data);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setPageError(
        error.response?.data?.message || "Failed to load transaction types",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingTransactionType(null);
    setFormData({
      transactionTypeCode: "",
      transactionTypeName: "",
      description: "",
      affectStock: false,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (transactionType: TransactionType) => {
    setEditingTransactionType(transactionType);
    setFormData({
      transactionTypeCode: transactionType.transactionTypeCode,
      transactionTypeName: transactionType.transactionTypeName,
      description: transactionType.description || "",
      affectStock: transactionType.affectStock,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const transactionTypeData = {
        ...formData,
        updatedBy: user.userName || "system",
      };
      if (editingTransactionType?.transactionTypeID) {
        await transactionTypeAPI.update(
          editingTransactionType.transactionTypeID,
          transactionTypeData,
        );
      } else {
        await transactionTypeAPI.create(transactionTypeData);
      }
      setShowModal(false);
      await loadTransactionTypes();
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
            error.response?.data?.message ||
            "Transaction type code already exists";
          setModalError(errorMessage);
        } else if (error.response?.status === 404) {
          setModalError("Transaction type not found");
        } else {
          setModalError(
            error.response?.data?.message || "Failed to save transaction type",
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
            Transaction Type Master
          </Typography>
          {hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create Transaction Type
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
            placeholder="Search by name or code..."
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
            <InputLabel>Affect Stock</InputLabel>
            <Select
              value={statusFilter}
              label="Affect Stock"
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "yes" | "no")
              }
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="yes">Yes</MenuItem>
              <MenuItem value="no">No</MenuItem>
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
                        active={sortField === "transactionTypeCode"}
                        direction={
                          sortField === "transactionTypeCode"
                            ? sortDirection
                            : "asc"
                        }
                        onClick={() => handleSort("transactionTypeCode")}
                      >
                        Code
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "transactionTypeName"}
                        direction={
                          sortField === "transactionTypeName"
                            ? sortDirection
                            : "asc"
                        }
                        onClick={() => handleSort("transactionTypeName")}
                      >
                        Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === "AffectStock"}
                        direction={
                          sortField === "AffectStock" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("AffectStock")}
                      >
                        Affect Stock
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Description</TableCell>
                    {hasUpdatePermission && (
                      <TableCell align="right">Actions</TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTransactionTypes.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasUpdatePermission ? 4 : 3}
                        align="center"
                      >
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No transaction types found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactionTypes.map((tt) => (
                      <TableRow key={tt.transactionTypeID} hover>
                        <TableCell>{tt.transactionTypeCode}</TableCell>
                        <TableCell>{tt.transactionTypeName}</TableCell>
                        <TableCell>
                          <Chip
                            label={tt.affectStock ? "Yes" : "No"}
                            color={tt.affectStock ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{tt.description}</TableCell>
                        {hasUpdatePermission && (
                          <TableCell align="right">
                            <Tooltip title="Edit Transaction Type">
                              <IconButton
                                color="primary"
                                onClick={() => handleEdit(tt)}
                                size="small"
                              >
                                <EditIcon />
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
              {filteredTransactionTypes.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No transaction types found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredTransactionTypes.map((tt) => (
                    <Card key={tt.transactionTypeID} variant="outlined">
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
                            {tt.transactionTypeCode}
                          </Typography>
                          <Chip
                            label={
                              tt.affectStock
                                ? "Affects Stock"
                                : "No Stock Impact"
                            }
                            color={tt.affectStock ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {tt.transactionTypeName}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {tt.description || ""}
                        </Typography>
                        {hasUpdatePermission && (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => handleEdit(tt)}
                              fullWidth
                            >
                              Edit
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
          {editingTransactionType
            ? "Edit Transaction Type"
            : "Create Transaction Type"}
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
                value={formData.transactionTypeCode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    transactionTypeCode: e.target.value,
                  })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    pattern: ".*\\S.*",
                    title: "Code cannot be empty",
                    maxLength: 10,
                  },
                }}
              />
              <TextField
                label="Name"
                value={formData.transactionTypeName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    transactionTypeName: e.target.value,
                  })
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: 30,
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

              <FormControlLabel
                control={
                  <Switch
                    checked={formData.affectStock}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        affectStock: e.target.checked,
                      })
                    }
                    color="primary"
                  />
                }
                label={
                  formData.affectStock
                    ? "Affects Stock"
                    : "Does Not Affect Stock"
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingTransactionType ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default TransactionTypeMaster;
