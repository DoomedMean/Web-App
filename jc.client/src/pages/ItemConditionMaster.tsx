import { useState, useEffect } from 'react';
import type { ItemCondition } from '../types';
import { itemConditionAPI } from '../services/api';
import {
  Box, Container, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, IconButton, Alert, CircularProgress, Toolbar, Card, CardContent, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';

function ItemConditionMaster() {
  const [itemConditions, setItemConditions] = useState<ItemCondition[]>([]);
  const [filteredItemConditions, setFilteredItemConditions] = useState<ItemCondition[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItemCondition, setEditingItemCondition] = useState<ItemCondition | null>(null);
  const [formData, setFormData] = useState({ conditionName: '', description: '' });

  useEffect(() => { loadItemConditions(); }, []);
  useEffect(() => {
    const filtered = searchTerm
        ? itemConditions.filter(ic => ic.itemConditionName.toLowerCase().includes(searchTerm.toLowerCase()))
      : itemConditions;
    setFilteredItemConditions(filtered);
  }, [searchTerm, itemConditions]);

  const loadItemConditions = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await itemConditionAPI.getAll();
      setItemConditions(data);
      setFilteredItemConditions(data);
    } catch (err) {
      setError('Failed to load item conditions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingItemCondition(null);
    setFormData({ conditionName: '', description: '' });
    setShowModal(true);
  };

  const handleEdit = (itemCondition: ItemCondition) => {
    setEditingItemCondition(itemCondition);
    setFormData({ conditionName: itemCondition.itemConditionName, description: itemCondition.description || '' });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      await itemConditionAPI.delete(id);
      await loadItemConditions();
    } catch (err) {
      setError('Failed to delete item condition');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const itemConditionData = { ...formData, updatedBy: user.userName || 'system' };
      if (editingItemCondition?.itemConditionID) {
        await itemConditionAPI.update(editingItemCondition.itemConditionID, itemConditionData);
      } else {
        await itemConditionAPI.create(itemConditionData);
      }
      setShowModal(false);
      await loadItemConditions();
    } catch (err) {
      setError('Failed to save item condition');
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
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>Item Condition Master</Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={handleCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create Item Condition
          </Button>
        </Toolbar>
        {error && <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>}
        <Box sx={{ mt: 3, mb: 3 }}>
          <TextField fullWidth placeholder="Search by condition name..." value={searchTerm}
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
                    <TableCell>Condition Name</TableCell><TableCell>Description</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItemConditions.length === 0 ? (
                    <TableRow><TableCell colSpan={3} align="center"><Typography color="text.secondary" sx={{ py: 3 }}>No item conditions found</Typography></TableCell></TableRow>
                  ) : (
                    filteredItemConditions.map((itemCondition) => (
                      <TableRow key={itemCondition.itemConditionID} hover>
                        <TableCell>{itemCondition.itemConditionName}</TableCell>
                        <TableCell>{itemCondition.description || '-'}</TableCell>
                        <TableCell align="right">
                          <IconButton color="primary" onClick={() => handleEdit(itemCondition)} size="small"><EditIcon /></IconButton>
                          <IconButton color="error" onClick={() => handleDelete(itemCondition.itemConditionID)} size="small"><DeleteIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredItemConditions.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>No item conditions found</Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredItemConditions.map((itemCondition) => (
                    <Card key={itemCondition.itemConditionID} variant="outlined">
                      <CardContent>
                        <Typography variant="h6" sx={{ mb: 1 }}>{itemCondition.itemConditionName}</Typography>
                        {itemCondition.description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{itemCondition.description}</Typography>}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button variant="outlined" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(itemCondition)} fullWidth>Edit</Button>
                          <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(itemCondition.itemConditionID)} fullWidth>Delete</Button>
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
        <DialogTitle>{editingItemCondition ? 'Edit Item Condition' : 'Create Item Condition'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField fullWidth label="Condition Name" value={formData.conditionName} onChange={(e) => setFormData({ ...formData, conditionName: e.target.value })} required />
              <TextField fullWidth label="Description" multiline rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingItemCondition ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default ItemConditionMaster;
