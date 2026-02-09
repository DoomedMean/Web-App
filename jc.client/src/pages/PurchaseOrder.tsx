import { useState, useEffect } from 'react';
import type { PurchaseOrder } from '../types';
import { purchaseOrderAPI } from '../services/api';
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
  Stack
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon
} from '@mui/icons-material';

function PurchaseOrderPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<PurchaseOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPurchaseOrders();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = purchaseOrders.filter(po =>
        po.purchaseOrderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        po.supplier?.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredOrders(filtered);
    } else {
      setFilteredOrders(purchaseOrders);
    }
  }, [searchTerm, purchaseOrders]);

  const loadPurchaseOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await purchaseOrderAPI.getAll();
      setPurchaseOrders(data);
      setFilteredOrders(data);
    } catch (err: unknown) {
      setError('Failed to load purchase orders');
      if (import.meta.env.DEV) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this purchase order?')) return;

    try {
      await purchaseOrderAPI.delete(id);
      await loadPurchaseOrders();
    } catch (err: unknown) {
      setError('Failed to delete purchase order');
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const getStatusColor = (status: string) => {
    const statusMap: { [key: string]: "default" | "primary" | "success" | "warning" | "error" } = {
      'Draft': 'default',
      'Pending': 'warning',
      'Approved': 'primary',
      'Completed': 'success',
      'Cancelled': 'error'
    };
    return statusMap[status] || 'default';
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
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' }
          }}
        >
          <Box sx={{ flex: { sm: 1 } }}>
            <Typography variant="h4" component="h1">
              Purchase Orders
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your purchase orders
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => alert('Create PO feature coming soon!')}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create New PO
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
            placeholder="Search by PO number or supplier..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
            }}
          />
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography>Loading purchase orders...</Typography>
            </Stack>
          </Box>
        ) : (
          <>
            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>PO Number</TableCell>
                    <TableCell>Supplier</TableCell>
                    <TableCell>Order Date</TableCell>
                    <TableCell align="right">Total Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                          No purchase orders found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow key={order.purchaseOrderID} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {order.purchaseOrderNo}
                          </Typography>
                        </TableCell>
                        <TableCell>{order.supplier?.supplierName || 'N/A'}</TableCell>
                        <TableCell>
                          {new Date(order.orderDate).toLocaleDateString('id-ID')}
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight="medium">
                            Rp {order.totalAmount.toLocaleString('id-ID')}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={order.status}
                            color={getStatusColor(order.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            color="primary"
                            onClick={() => alert('Edit feature coming soon!')}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => order.purchaseOrderID && handleDelete(order.purchaseOrderID)}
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
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredOrders.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                  No purchase orders found
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredOrders.map((order) => (
                    <Card key={order.purchaseOrderID} variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {order.purchaseOrderNo}
                            </Typography>
                            <Typography variant="h6">
                              {order.supplier?.supplierName || 'N/A'}
                            </Typography>
                          </Box>
                          <Chip
                            label={order.status}
                            color={getStatusColor(order.status)}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Order Date: {new Date(order.orderDate).toLocaleDateString('id-ID')}
                        </Typography>
                        <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                          Rp {order.totalAmount.toLocaleString('id-ID')}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() => alert('Edit feature coming soon!')}
                            fullWidth
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            startIcon={<DeleteIcon />}
                            onClick={() => order.purchaseOrderID && handleDelete(order.purchaseOrderID)}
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

export default PurchaseOrderPage;
