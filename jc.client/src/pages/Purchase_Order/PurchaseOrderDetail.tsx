import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Card,
  CardContent,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Alert,
  CircularProgress,
  Autocomplete,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

import type { Product } from "../../types/master/index";
import type { PurchaseOrderDetail as PODetail } from "../../types/purchase/index";
import { productAPI } from "../../services/master/api";
import { purchaseOrderDetailAPI } from "../../services/purchase/api";

/* ================= TYPES ================= */
interface DetailForm {
  purchaseOrderDetailID?: number;
  productID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}

/* ================= COMPONENT ================= */
export default function PurchaseOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const purchaseOrderID = Number(id);

  if (!purchaseOrderID) {
    return <Alert severity="error">Invalid Purchase Order ID</Alert>;
  }

  const [details, setDetails] = useState<PODetail[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<DetailForm | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    loadDetails();
    loadProducts();
  }, []);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const data = await purchaseOrderDetailAPI.getById(purchaseOrderID);
      setDetails(data ? [data] : []);
    } catch {
      setError("Failed to load purchase order details");
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    const data = await productAPI.getAll();
    setProducts(data.filter((p) => p.isActive));
  };

  /* ================= DIALOG ================= */
  const openCreate = () => {
    setEditing({
      productID: 0,
      qtyOrderedBase: 1,
      pricePerUnit: 0,
    });
    setOpenDialog(true);
  };

  const openEdit = (d: PODetail) => {
    setEditing({
      purchaseOrderDetailID: d.purchaseOrderDetailID,
      productID: d.productID,
      qtyOrderedBase: d.qtyOrderBase,
      pricePerUnit: d.pricePerUnit,
    });
    setOpenDialog(true);
  };

  const closeDialog = () => {
    setOpenDialog(false);
    setEditing(null);
    setError("");
    setSuccess("");
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!editing) return;

    if (
      !editing.productID ||
      editing.qtyOrderedBase <= 0 ||
      editing.pricePerUnit <= 0
    ) {
      setError("Please fill all fields correctly");
      return;
    }

    try {
      setLoading(true);

      if (editing.purchaseOrderDetailID) {
        await purchaseOrderDetailAPI.update(editing.purchaseOrderDetailID, {
          qtyOrderedBase: editing.qtyOrderedBase,
          pricePerUnit: editing.pricePerUnit,
        });
        setSuccess("Item updated");
      } else {
        await purchaseOrderDetailAPI.create({
          purchaseOrderID,
          productID: editing.productID,
          qtyOrderedBase: editing.qtyOrderedBase,
          pricePerUnit: editing.pricePerUnit,
        });
        setSuccess("Item added");
      }

      await loadDetails();
      setTimeout(closeDialog, 700);
    } catch {
      setError("Failed to save item");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  // const handleDelete = async (id: number) => {
  //   if (!confirm("Delete this item?")) return;
  //   await purchaseOrderDetailAPI.delete(id);
  //   await loadDetails();
  // };

  /* ================= CALC ================= */
  const totalAmount = details.reduce(
    (sum, d) => sum + d.qtyOrderBase * d.pricePerUnit,
    0,
  );

  const subtotal =
    (editing?.qtyOrderedBase || 0) * (editing?.pricePerUnit || 0);

  /* ================= UI ================= */
  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {/* ===== HEADER ===== */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h5" fontWeight="bold">
              Purchase Order Detail
            </Typography>
            <Typography color="text.secondary">
              PO ID: #{purchaseOrderID}
            </Typography>
          </Box>

          <Box textAlign={{ sm: "right" }}>
            <Typography variant="caption" color="text.secondary">
              Total Amount
            </Typography>
            <Typography variant="h6" color="primary" fontWeight="bold">
              Rp {totalAmount.toLocaleString("id-ID")}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* ===== CONTENT ===== */}
      <Paper sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Typography variant="h6">Items</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
          >
            Add Item
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {loading ? (
          <Box textAlign="center" py={4}>
            <CircularProgress />
          </Box>
        ) : details.length === 0 ? (
          <Alert severity="info">No items added yet</Alert>
        ) : (
          <>
            {/* ===== DESKTOP TABLE ===== */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Product</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Price</TableCell>
                    <TableCell align="right">Subtotal</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {details.map((d) => (
                    <TableRow key={d.purchaseOrderDetailID} hover>
                      <TableCell>{d.productName}</TableCell>
                      <TableCell align="right">{d.qtyOrderBase}</TableCell>
                      <TableCell align="right">
                        Rp {d.pricePerUnit.toLocaleString("id-ID")}
                      </TableCell>
                      <TableCell align="right">
                        Rp{" "}
                        {(d.qtyOrderBase * d.pricePerUnit).toLocaleString(
                          "id-ID",
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton onClick={() => openEdit(d)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* ===== MOBILE CARD ===== */}
            <Stack spacing={2} sx={{ display: { xs: "block", md: "none" } }}>
              {details.map((d) => (
                <Card key={d.purchaseOrderDetailID}>
                  <CardContent>
                    <Typography fontWeight="bold">{d.productName}</Typography>
                    <Typography>Qty: {d.qtyOrderBase}</Typography>
                    <Typography>
                      Price: Rp {d.pricePerUnit.toLocaleString("id-ID")}
                    </Typography>
                    <Typography fontWeight="bold" mt={1}>
                      Rp{" "}
                      {(d.qtyOrderBase * d.pricePerUnit).toLocaleString(
                        "id-ID",
                      )}
                    </Typography>

                    <Stack direction="row" spacing={1} mt={2}>
                      <Button fullWidth onClick={() => openEdit(d)}>
                        Edit
                      </Button>
                      <Button fullWidth color="error">
                        Delete
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </>
        )}
      </Paper>

      {/* ===== DIALOG ===== */}
      <Dialog open={openDialog} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {editing?.purchaseOrderDetailID ? "Edit Item" : "Add Item"}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Autocomplete
              options={products}
              getOptionLabel={(o) => o.productName}
              disabled={!!editing?.purchaseOrderDetailID}
              value={
                products.find((p) => p.productID === editing?.productID) || null
              }
              onChange={(_, v) =>
                setEditing(
                  (prev) =>
                    prev && {
                      ...prev,
                      productID: v?.productID || 0,
                      // pricePerUnit: v?.purchase_price || 0,
                    },
                )
              }
              renderInput={(params) => (
                <TextField {...params} label="Product" required />
              )}
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Quantity"
                type="number"
                required
                fullWidth
                inputProps={{ min: 1 }}
                value={editing?.qtyOrderedBase || ""}
                onChange={(e) =>
                  setEditing(
                    (prev) =>
                      prev && {
                        ...prev,
                        qtyOrderedBase: Number(e.target.value),
                      },
                  )
                }
              />

              <TextField
                label="Price"
                type="number"
                required
                fullWidth
                inputProps={{ min: 0, step: 0.01 }}
                value={editing?.pricePerUnit || ""}
                onChange={(e) =>
                  setEditing(
                    (prev) =>
                      prev && {
                        ...prev,
                        pricePerUnit: Number(e.target.value),
                      },
                  )
                }
              />
            </Stack>

            <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
              <Stack direction="row" justifyContent="space-between">
                <Typography fontWeight="bold">Subtotal</Typography>
                <Typography fontWeight="bold" color="primary">
                  Rp {subtotal.toLocaleString("id-ID")}
                </Typography>
              </Stack>
            </Paper>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog} startIcon={<CloseIcon />}>
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={loading}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
