import { useState, useEffect } from 'react';
import type { TransactionType } from '../types';
import { transactionTypeAPI } from '../services/api';
import {
  Box, Container, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, IconButton, Alert, CircularProgress, Toolbar, Card, CardContent, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';

function TransactionTypeMaster() {
  const [transactionTypes, setTransactionTypes] = useState<TransactionType[]>([]);
  const [filteredTransactionTypes, setFilteredTransactionTypes] = useState<TransactionType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTransactionType, setEditingTransactionType] = useState<TransactionType | null>(null);
  const [formData, setFormData] = useState({ transactionTypeName: '', description: '' });

  useEffect(() => { loadTransactionTypes(); }, []);
  useEffect(() => {
    const filtered = searchTerm
      ? transactionTypes.filter(tt => tt.transactionTypeName.toLowerCase().includes(searchTerm.toLowerCase()))
      : transactionTypes;
    setFilteredTransactionTypes(filtered);
  }, [searchTerm, transactionTypes]);

  const loadTransactionTypes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await transactionTypeAPI.getAll();
      setTransactionTypes(data);
      setFilteredTransactionTypes(data);
    } catch (err) {
      setError('Failed to load transaction types');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingTransactionType(null);
    setFormData({ transactionTypeName: '', description: '' });
    setShowModal(true);
  };

  const handleEdit = (transactionType: TransactionType) => {
    setEditingTransactionType(transactionType);
    setFormData({ transactionTypeName: transactionType.transactionTypeName, description: transactionType.description || '' });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      await transactionTypeAPI.delete(id);
      await loadTransactionTypes();
    } catch (err) {
      setError('Failed to delete transaction type');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const transactionTypeData = { ...formData, updatedBy: user.userName || 'system' };
      if (editingTransactionType?.transactionTypeID) {
        await transactionTypeAPI.update(editingTransactionType.transactionTypeID, transactionTypeData);
      } else {
        await transactionTypeAPI.create(transactionTypeData);
      }
      setShowModal(false);
      await loadTransactionTypes();
    } catch (err) {
      setError('Failed to save transaction type');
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
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>Transaction Type Master</Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={handleCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create Transaction Type
          </Button>
        </Toolbar>
        {error && <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>}
        <Box sx={{ mt: 3, mb: 3 }}>
          <TextField fullWidth placeholder="Search by transaction type name..." value={searchTerm}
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
                    <TableCell>Transaction Type Name</TableCell><TableCell>Description</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTransactionTypes.length === 0 ? (
                    <TableRow><TableCell colSpan={3} align="center"><Typography color="text.secondary" sx={{ py: 3 }}>No transaction types found</Typography></TableCell></TableRow>
                  ) : (
                    filteredTransactionTypes.map((transactionType) => (
                      <TableRow key={transactionType.transactionTypeID} hover>
                        <TableCell>{transactionType.transactionTypeName}</TableCell>
                        <TableCell>{transactionType.description || '-'}</TableCell>
                        <TableCell align="right">
                          <IconButton color="primary" onClick={() => handleEdit(transactionType)} size="small"><EditIcon /></IconButton>
                          <IconButton color="error" onClick={() => handleDelete(transactionType.transactionTypeID)} size="small"><DeleteIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredTransactionTypes.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>No transaction types found</Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredTransactionTypes.map((transactionType) => (
                    <Card key={transactionType.transactionTypeID} variant="outlined">
                      <CardContent>
                        <Typography variant="h6" sx={{ mb: 1 }}>{transactionType.transactionTypeName}</Typography>
                        {transactionType.description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{transactionType.description}</Typography>}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button variant="outlined" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(transactionType)} fullWidth>Edit</Button>
                          <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(transactionType.transactionTypeID)} fullWidth>Delete</Button>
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
        <DialogTitle>{editingTransactionType ? 'Edit Transaction Type' : 'Create Transaction Type'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField fullWidth label="Transaction Type Name" value={formData.transactionTypeName} onChange={(e) => setFormData({ ...formData, transactionTypeName: e.target.value })} required />
              <TextField fullWidth label="Description" multiline rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingTransactionType ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default TransactionTypeMaster;
