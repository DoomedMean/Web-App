import { useState, useEffect } from "react";
import type { PurchaseReceipt } from "../../types/purchase/index";
import { purchaseReceiptAPI } from "../../services/purchase/api";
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
  Receipt as ReceiptIcon,
} from "@mui/icons-material";

function PurchaseReceiptPage() {
  const [purchaseReceipts, setPurchaseReceipts] = useState<PurchaseReceipt[]>(
    [],
  );
  const [filteredReceipts, setFilteredReceipts] = useState<PurchaseReceipt[]>(
    [],
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPurchaseReceipts();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = purchaseReceipts.filter(
        (pr) =>
          pr.purchaseReceiptNo
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          pr.supplier?.supplierName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          pr.supplierInvoiceNo
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
      setFilteredReceipts(filtered);
    } else {
      setFilteredReceipts(purchaseReceipts);
    }
  }, [searchTerm, purchaseReceipts]);

  const loadPurchaseReceipts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await purchaseReceiptAPI.getAll();
      setPurchaseReceipts(data);
      setFilteredReceipts(data);
    } catch (err: unknown) {
      setError("Failed to load purchase receipts");
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this purchase receipt?"))
      return;

    try {
      await purchaseReceiptAPI.delete(id);
      await loadPurchaseReceipts();
    } catch (err: unknown) {
      setError("Failed to delete purchase receipt");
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
      Received: "success",
      Completed: "success",
      Cancelled: "error",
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
              Purchase Receipts
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage goods receipts from suppliers
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => alert("Create Receipt feature coming soon!")}
            sx={{ width: { xs: "100%", sm: "auto" } }}
          >
            Create New Receipt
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
            placeholder="Search by receipt number, supplier, or invoice number..."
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
              <Typography>Loading purchase receipts...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Receipt No.</TableCell>
                    <TableCell>Supplier</TableCell>
                    <TableCell>Invoice No.</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredReceipts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No purchase receipts found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReceipts.map((receipt) => (
                      <TableRow key={receipt.purchaseReceiptID} hover>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <ReceiptIcon fontSize="small" color="action" />
                            <Typography variant="body2" fontWeight="medium">
                              {receipt.purchaseReceiptNo}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {receipt.supplier?.supplierName || "N/A"}
                        </TableCell>
                        <TableCell>
                          {receipt.supplierInvoiceNo || "-"}
                        </TableCell>
                        <TableCell>
                          {receipt.location?.locationName || "N/A"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={receipt.status}
                            color={getStatusColor(receipt.status)}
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
                              receipt.purchaseReceiptID &&
                              handleDelete(receipt.purchaseReceiptID)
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
              {filteredReceipts.length === 0 ? (
                <Typography
                  color="text.secondary"
                  align="center"
                  sx={{ py: 3 }}
                >
                  No purchase receipts found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredReceipts.map((receipt) => (
                    <Card key={receipt.purchaseReceiptID} variant="outlined">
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
                              {receipt.purchaseReceiptNo}
                            </Typography>
                            <Typography variant="h6">
                              {receipt.supplier?.supplierName || "N/A"}
                            </Typography>
                          </Box>
                          <Chip
                            label={receipt.status}
                            color={getStatusColor(receipt.status)}
                            size="small"
                          />
                        </Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          Invoice: {receipt.supplierInvoiceNo || "-"}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2 }}
                        >
                          Location: {receipt.location?.locationName || "N/A"}
                        </Typography>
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
                              receipt.purchaseReceiptID &&
                              handleDelete(receipt.purchaseReceiptID)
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

export default PurchaseReceiptPage;
