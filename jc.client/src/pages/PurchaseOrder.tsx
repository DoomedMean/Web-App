import { useState, useEffect } from 'react';
import type { PurchaseOrder, Supplier, Product, PurchaseOrderType, CreatePurchaseOrderDto, CreatePurchaseOrderDetailDto, UpdatePurchaseOrderDto, UpdatePurchaseOrderDetailDto } from '../types';
import { purchaseOrderAPI, supplierAPI, productAPI, purchaseOrderTypeAPI } from '../services/api';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Save as SaveIcon,
  Close as CloseIcon
} from '@mui/icons-material';

interface PurchaseOrderDetailForm {
  productID: number;
  productName?: string;
  qtyOrderedBase: number;
  pricePerUnit: number;
  subTotal: number;
}

function PurchaseOrderPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<PurchaseOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form states
  const [supplierID, setSupplierID] = useState<number>(0);
  const [purchaseOrderTypeID, setPurchaseOrderTypeID] = useState<number>(0);
  const [orderDate, setOrderDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<string>('Draft');
  const [details, setDetails] = useState<PurchaseOrderDetailForm[]>([]);
  
  // Lookup data
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrderTypes, setPurchaseOrderTypes] = useState<PurchaseOrderType[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    loadPurchaseOrders();
    loadSuppliers();
    loadPurchaseOrderTypes();
    loadProducts();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = purchaseOrders.filter(po =>
        po.purchaseOrderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (po.supplier?.supplierName || po.supplierName || '').toLowerCase().includes(searchTerm.toLowerCase())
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

  const loadSuppliers = async () => {
    try {
      const data = await supplierAPI.getAll();
      setSuppliers(data.filter(s => s.isActive));
    } catch (err: unknown) {
      if (import.meta.env.DEV) {
        console.error('Failed to load suppliers:', err);
      }
    }
  };

  const loadPurchaseOrderTypes = async () => {
    try {
      const data = await purchaseOrderTypeAPI.getAll();
      setPurchaseOrderTypes(data.filter(pt => pt.isActive));
    } catch (err: unknown) {
      if (import.meta.env.DEV) {
        console.error('Failed to load purchase order types:', err);
      }
    }
  };

  const loadProducts = async () => {
    try {
      const data = await productAPI.getAll();
      setProducts(data.filter(p => p.isActive));
    } catch (err: unknown) {
      if (import.meta.env.DEV) {
        console.error('Failed to load products:', err);
      }
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setSupplierID(0);
    setPurchaseOrderTypeID(0);
    setOrderDate(new Date().toISOString().split('T')[0]);
    setStatus('Draft');
    setDetails([]);
    setOpenDialog(true);
  };

  const handleOpenEdit = async (id: number) => {
    try {
      const po = await purchaseOrderAPI.getById(id);
      setEditingId(id);
      setSupplierID(po.supplierID);
      setPurchaseOrderTypeID(po.purchaseOrderTypeID);
      setOrderDate(po.orderDate.split('T')[0]);
      setStatus(po.status);
      setDetails(
        (po.details || []).map(d => ({
          productID: d.productID,
          productName: d.productName,
          qtyOrderedBase: d.qtyOrderedBase,
          pricePerUnit: d.pricePerUnit,
          subTotal: d.qtyOrderedBase * d.pricePerUnit
        }))
      );
      setOpenDialog(true);
    } catch (err: unknown) {
      setError('Failed to load purchase order details');
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingId(null);
    setError('');
    setSuccess('');
  };

  const handleAddDetail = () => {
    setDetails([
      ...details,
      {
        productID: 0,
        qtyOrderedBase: 1,
        pricePerUnit: 0,
        subTotal: 0
      }
    ]);
  };

  const handleRemoveDetail = (index: number) => {
    setDetails(details.filter((_, i) => i !== index));
  };

  const handleDetailChange = (index: number, field: keyof PurchaseOrderDetailForm, value: any) => {
    const newDetails = [...details];
    newDetails[index] = { ...newDetails[index], [field]: value };
    
    if (field === 'productID') {
      const product = products.find(p => p.productID === value);
      if (product) {
        newDetails[index].productName = product.productName;
        newDetails[index].pricePerUnit = product.purchase_price;
      }
    }
    
    if (field === 'qtyOrderedBase' || field === 'pricePerUnit') {
      newDetails[index].subTotal = newDetails[index].qtyOrderedBase * newDetails[index].pricePerUnit;
    }
    
    setDetails(newDetails);
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    
    // Validation
    if (!supplierID) {
      setError('Please select a supplier');
      return;
    }
    
    if (!purchaseOrderTypeID) {
      setError('Please select purchase order type');
      return;
    }
    
    if (!orderDate) {
      setError('Please select order date');
      return;
    }
    
    if (details.length === 0) {
      setError('Please add at least one item');
      return;
    }
    
    for (const detail of details) {
      if (!detail.productID) {
        setError('Please select product for all items');
        return;
      }
      if (detail.qtyOrderedBase <= 0) {
        setError('Quantity must be greater than 0');
        return;
      }
      if (detail.pricePerUnit <= 0) {
        setError('Price must be greater than 0');
        return;
      }
    }
    
    try {
      if (editingId) {
        // Update
        const updateDto: UpdatePurchaseOrderDto = {
          supplierID,
          purchaseOrderTypeID,
          orderDate: new Date(orderDate).toISOString(),
          status,
          details: details.map(d => ({
            productID: d.productID,
            qtyOrderedBase: d.qtyOrderedBase,
            pricePerUnit: d.pricePerUnit
          } as UpdatePurchaseOrderDetailDto))
        };
        
        await purchaseOrderAPI.update(editingId, updateDto);
        setSuccess('Purchase order updated successfully');
      } else {
        // Create
        const createDto: CreatePurchaseOrderDto = {
          supplierID,
          purchaseOrderTypeID,
          orderDate: new Date(orderDate).toISOString(),
          status,
          details: details.map(d => ({
            productID: d.productID,
            qtyOrderedBase: d.qtyOrderedBase,
            pricePerUnit: d.pricePerUnit
          } as CreatePurchaseOrderDetailDto))
        };
        
        await purchaseOrderAPI.create(createDto);
        setSuccess('Purchase order created successfully');
      }
      
      await loadPurchaseOrders();
      setTimeout(() => {
        handleCloseDialog();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save purchase order');
      if (import.meta.env.DEV) {
        console.error(err);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this purchase order?')) return;

    try {
      await purchaseOrderAPI.delete(id);
      setSuccess('Purchase order deleted successfully');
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

  const getTotalAmount = () => {
    return details.reduce((sum, d) => sum + d.subTotal, 0);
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
            onClick={handleOpenCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create New PO
          </Button>
        </Toolbar>

        {error && !openDialog && (
          <Alert severity="error" sx={{ mt: 2, mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && !openDialog && (
          <Alert severity="success" sx={{ mt: 2, mb: 2 }} onClose={() => setSuccess('')}>
            {success}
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
                    <TableCell>Type</TableCell>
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
                      <TableCell colSpan={7} align="center">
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
                        <TableCell>{order.purchaseOrderType?.purchaseOrderTypeName || order.purchaseOrderTypeName || 'N/A'}</TableCell>
                        <TableCell>{order.supplier?.supplierName || order.supplierName || 'N/A'}</TableCell>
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
                            onClick={() => order.purchaseOrderID && handleOpenEdit(order.purchaseOrderID)}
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
                              {order.supplier?.supplierName || order.supplierName || 'N/A'}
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
                            onClick={() => order.purchaseOrderID && handleOpenEdit(order.purchaseOrderID)}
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

      {/* Create/Edit Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog} 
        maxWidth="md" 
        fullWidth
        fullScreen={window.innerWidth < 600}
      >
        <DialogTitle>
          {editingId ? 'Edit Purchase Order' : 'Create New Purchase Order'}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}
          
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Supplier</InputLabel>
                <Select
                  value={supplierID}
                  onChange={(e) => setSupplierID(Number(e.target.value))}
                  label="Supplier"
                >
                  <MenuItem value={0}>-- Select Supplier --</MenuItem>
                  {suppliers.map((supplier) => (
                    <MenuItem key={supplier.supplierID} value={supplier.supplierID}>
                      {supplier.supplierName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Type</InputLabel>
                <Select
                  value={purchaseOrderTypeID}
                  onChange={(e) => setPurchaseOrderTypeID(Number(e.target.value))}
                  label="Type"
                >
                  <MenuItem value={0}>-- Select Type --</MenuItem>
                  {purchaseOrderTypes.map((type) => (
                    <MenuItem key={type.purchaseOrderTypeID} value={type.purchaseOrderTypeID}>
                      {type.purchaseOrderTypeName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Order Date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Status</InputLabel>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="Draft">Draft</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Approved">Approved</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Items</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddDetail}
                >
                  Add Item
                </Button>
              </Box>
              
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {details.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          <Typography color="text.secondary" sx={{ py: 2 }}>
                            No items added yet
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      details.map((detail, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Autocomplete
                              size="small"
                              options={products}
                              getOptionLabel={(option) => option.productName}
                              value={products.find(p => p.productID === detail.productID) || null}
                              onChange={(_, newValue) => {
                                if (newValue) {
                                  handleDetailChange(index, 'productID', newValue.productID);
                                }
                              }}
                              renderInput={(params) => (
                                <TextField {...params} placeholder="Select product" />
                              )}
                              sx={{ minWidth: 200 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <TextField
                              size="small"
                              type="number"
                              value={detail.qtyOrderedBase}
                              onChange={(e) => handleDetailChange(index, 'qtyOrderedBase', Number(e.target.value))}
                              sx={{ width: 80 }}
                              inputProps={{ min: 1 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <TextField
                              size="small"
                              type="number"
                              value={detail.pricePerUnit}
                              onChange={(e) => handleDetailChange(index, 'pricePerUnit', Number(e.target.value))}
                              sx={{ width: 120 }}
                              inputProps={{ min: 0, step: 0.01 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2">
                              Rp {detail.subTotal.toLocaleString('id-ID')}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveDetail(index)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                    {details.length > 0 && (
                      <TableRow>
                        <TableCell colSpan={3} align="right">
                          <Typography variant="h6">Total:</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="h6" color="primary">
                            Rp {getTotalAmount().toLocaleString('id-ID')}
                          </Typography>
                        </TableCell>
                        <TableCell />
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} startIcon={<CloseIcon />}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            startIcon={<SaveIcon />}
            disabled={!!success}
          >
            {editingId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default PurchaseOrderPage;
