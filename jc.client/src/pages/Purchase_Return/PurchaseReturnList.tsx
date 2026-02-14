import { useState, useEffect } from "react";
import type { PurchaseReturn } from "../../types/purchase/index";
import { purchaseReturnAPI } from "../../services/purchase/api";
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
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Toolbar,
  Card,
  CardContent,
  Stack,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  AssignmentReturn as ReturnIcon,
} from "@mui/icons-material";

function PurchaseReturnPage() {
  const [purchaseReturns, setPurchaseReturns] = useState<PurchaseReturn[]>([]);
  const [filteredReturns, setFilteredReturns] = useState<PurchaseReturn[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPurchaseReturns();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = purchaseReturns.filter(
        (pr) =>
          pr.purchaseReturnNo
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          pr.supplier?.supplierName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
      setFilteredReturns(filtered);
    } else {
      setFilteredReturns(purchaseReturns);
    }
  }, [searchTerm, purchaseReturns]);

  const loadPurchaseReturns = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await purchaseReturnAPI.getAll();
      setPurchaseReturns(data);
      setFilteredReturns(data);
    } catch (err: unknown) {
      setError("Failed to load purchase returns");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this purchase return?"))
      return;

    try {
      await purchaseReturnAPI.delete(id);
      await loadPurchaseReturns();
    } catch (err: unknown) {
      setError("Failed to delete purchase return");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const getStatusColor = (status: string) => {
    const statusMap: {
      [key: string]: "default" | "primary" | "success" | "warning" | "error";
    } = {
      Draft: "default",
      Pending: "warning",
      Approved: "primary",
      Completed: "success",
      Rejected: "error",
    };
    return statusMap[status] || "default";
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
          <Box sx={{ flex: { sm: 1 } }}>
            <Typography variant="h4" component="h1">
              Purchase Returns
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage returns to suppliers
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => alert("Create Return feature coming soon!")}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Create New Return
          </Button>
        </Toolbar>

        {error && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ mt: 3, mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search by return number or supplier..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ mr: 1, color: "action.active" }} />
              ),
            }}
          />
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
              <Typography>Loading purchase returns...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Return No.</TableCell>
                    <TableCell>Supplier</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Reason</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredReturns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No purchase returns found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReturns.map((returnItem) => (
                      <TableRow key={returnItem.purchaseReturnID} hover>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <ReturnIcon fontSize="small" color="action" />
                            <Typography variant="body2" fontWeight="medium">
                              {returnItem.purchaseReturnNo}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {returnItem.supplier?.supplierName || "N/A"}
                        </TableCell>
                        <TableCell>
                          {returnItem.location?.locationName || "N/A"}
                        </TableCell>
                        <TableCell>
                          {returnItem.reason?.reasonName || "-"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={returnItem.status}
                            color={getStatusColor(returnItem.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            color="primary"
                            onClick={() => alert("Edit feature coming soon!")}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() =>
                              returnItem.purchaseReturnID &&
                              handleDelete(returnItem.purchaseReturnID)
                            }
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Mobile Card View */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {filteredReturns.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No purchase returns found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredReturns.map((returnItem) => (
                    <Card key={returnItem.purchaseReturnID} variant="outlined">
                      <CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 2,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {returnItem.purchaseReturnNo}
                            </Typography>
                            <Typography variant="h6">
                              {returnItem.supplier?.supplierName || "N/A"}
                            </Typography>
                          </Box>
                          <Chip
                            label={returnItem.status}
                            color={getStatusColor(returnItem.status)}
                            size="small"
                          />
                        </Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          Location: {returnItem.location?.locationName || "N/A"}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2 }}
                        >
                          Reason: {returnItem.reason?.reasonName || "-"}
                        </Typography>
                        {returnItem.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2, fontStyle: "italic" }}
                          >
                            "{returnItem.description}"
                          </Typography>
                        )}
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() => alert("Edit feature coming soon!")}
                            fullWidth
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            startIcon={<DeleteIcon />}
                            onClick={() =>
                              returnItem.purchaseReturnID &&
                              handleDelete(returnItem.purchaseReturnID)
                            }
                            fullWidth
                          >
                            Delete
                          </Button>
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

export default PurchaseReturnPage;
