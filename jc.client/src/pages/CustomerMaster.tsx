import { useState, useEffect } from 'react';
import type { Customer } from '../types';
import { customerAPI } from '../services/api';
import {
  Box, Container, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, Chip, IconButton, Alert, CircularProgress, FormControlLabel,
  Checkbox, Toolbar, Card, CardContent, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';

function CustomerMaster() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    customerCode: '',
    customerName: '',
    description: '',
    isActive: true,
  });

  useEffect(() => { loadCustomers(); }, []);
  useEffect(() => {
    const filtered = searchTerm
      ? customers.filter(c => c.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
      : customers;
    setFilteredCustomers(filtered);
  }, [searchTerm, customers]);

  const loadCustomers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await customerAPI.getAll();
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (err) {
      setError('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCustomer(null);
    setFormData({ customerCode: '', customerName: '', description: '', isActive: true });
    setShowModal(true);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      customerCode: customer.customerCode,
      customerName: customer.customerName,
      description: customer.description || '',
      isActive: customer.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      await customerAPI.delete(id);
      await loadCustomers();
    } catch (err) {
      setError('Failed to delete customer');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const customerData = { ...formData, createdBy: user.userName || 'system', updatedBy: user.userName || 'system' };
      if (editingCustomer?.customerID) {
        await customerAPI.update(editingCustomer.customerID, customerData);
      } else {
        await customerAPI.create(customerData);
      }
      setShowModal(false);
      await loadCustomers();
    } catch (err) {
      setError('Failed to save customer');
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
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' }
          }}
        >
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>Customer Master</Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={handleCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create Customer
          </Button>
        </Toolbar>
        {error && <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>}
        <Box sx={{ mt: 3, mb: 3 }}>
          <TextField fullWidth placeholder="Search by code or name..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} /> }} />
        </Box>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
            <Stack alignItems="center" spacing={2}><CircularProgress /><Typography>Loading...</Typography></Stack>
          </Box>
        ) : (
          <>
            <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell><TableCell>Customer Name</TableCell><TableCell>Description</TableCell>
                    <TableCell>Status</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredCustomers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} align="center"><Typography color="text.secondary" sx={{ py: 3 }}>No customers found</Typography></TableCell></TableRow>
                  ) : (
                    filteredCustomers.map((customer) => (
                      <TableRow key={customer.customerID} hover>
                        <TableCell>{customer.customerCode}</TableCell>
                        <TableCell>{customer.customerName}</TableCell>
                        <TableCell>{customer.description || '-'}</TableCell>
                        <TableCell><Chip label={customer.isActive ? 'Active' : 'Inactive'} color={customer.isActive ? 'success' : 'default'} size="small" /></TableCell>
                        <TableCell align="right">
                          <IconButton color="primary" onClick={() => handleEdit(customer)} size="small"><EditIcon /></IconButton>
                          <IconButton color="error" onClick={() => handleDelete(customer.customerID)} size="small"><DeleteIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredCustomers.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>No customers found</Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredCustomers.map((customer) => (
                    <Card key={customer.customerID} variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">{customer.customerCode}</Typography>
                            <Typography variant="h6">{customer.customerName}</Typography>
                          </Box>
                          <Chip label={customer.isActive ? 'Active' : 'Inactive'} color={customer.isActive ? 'success' : 'default'} size="small" />
                        </Box>
                        {customer.description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{customer.description}</Typography>}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button variant="outlined" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(customer)} fullWidth>Edit</Button>
                          <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(customer.customerID)} fullWidth>Delete</Button>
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
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Create Customer'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField fullWidth label="Customer Code" value={formData.customerCode} onChange={(e) => setFormData({ ...formData, customerCode: e.target.value })} required />
              <TextField fullWidth label="Customer Name" value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} required />
              <TextField fullWidth label="Description" multiline rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              <FormControlLabel control={<Checkbox checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />} label="Active" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingCustomer ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default CustomerMaster;
