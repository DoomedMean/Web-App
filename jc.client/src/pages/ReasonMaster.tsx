import { useState, useEffect } from 'react';
import type { Reason } from '../types';
import { reasonAPI } from '../services/api';
import {
  Box, Container, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, IconButton, Alert, CircularProgress, FormControl, InputLabel,
  Select, MenuItem, Toolbar, Card, CardContent, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';

function ReasonMaster() {
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [filteredReasons, setFilteredReasons] = useState<Reason[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingReason, setEditingReason] = useState<Reason | null>(null);
  const [formData, setFormData] = useState({ reasonName: '', reasonType: 'PurchaseReturn', description: '' });

  useEffect(() => { loadReasons(); }, []);
  useEffect(() => {
    const filtered = searchTerm
      ? reasons.filter(r => r.reasonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.reasonType.toLowerCase().includes(searchTerm.toLowerCase()))
      : reasons;
    setFilteredReasons(filtered);
  }, [searchTerm, reasons]);

  const loadReasons = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reasonAPI.getAll();
      setReasons(data);
      setFilteredReasons(data);
    } catch (err) {
      setError('Failed to load reasons');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingReason(null);
    setFormData({ reasonName: '', reasonType: 'PurchaseReturn', description: '' });
    setShowModal(true);
  };

  const handleEdit = (reason: Reason) => {
    setEditingReason(reason);
    setFormData({ reasonName: reason.reasonName, reasonType: reason.reasonType, description: reason.description || '' });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      await reasonAPI.delete(id);
      await loadReasons();
    } catch (err) {
      setError('Failed to delete reason');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const reasonData = { ...formData, updatedBy: user.userName || 'system' };
      if (editingReason?.reasonID) {
        await reasonAPI.update(editingReason.reasonID, reasonData);
      } else {
        await reasonAPI.create(reasonData);
      }
      setShowModal(false);
      await loadReasons();
    } catch (err) {
      setError('Failed to save reason');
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
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>Reason Master</Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={handleCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create Reason
          </Button>
        </Toolbar>
        {error && <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>}
        <Box sx={{ mt: 3, mb: 3 }}>
          <TextField fullWidth placeholder="Search by name or type..." value={searchTerm}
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
                    <TableCell>Reason Name</TableCell><TableCell>Type</TableCell><TableCell>Description</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredReasons.length === 0 ? (
                    <TableRow><TableCell colSpan={4} align="center"><Typography color="text.secondary" sx={{ py: 3 }}>No reasons found</Typography></TableCell></TableRow>
                  ) : (
                    filteredReasons.map((reason) => (
                      <TableRow key={reason.reasonID} hover>
                        <TableCell>{reason.reasonName}</TableCell>
                        <TableCell>{reason.reasonType}</TableCell>
                        <TableCell>{reason.description || '-'}</TableCell>
                        <TableCell align="right">
                          <IconButton color="primary" onClick={() => handleEdit(reason)} size="small"><EditIcon /></IconButton>
                          <IconButton color="error" onClick={() => handleDelete(reason.reasonID)} size="small"><DeleteIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredReasons.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>No reasons found</Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredReasons.map((reason) => (
                    <Card key={reason.reasonID} variant="outlined">
                      <CardContent>
                        <Typography variant="h6" sx={{ mb: 1 }}>{reason.reasonName}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Type: {reason.reasonType}</Typography>
                        {reason.description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{reason.description}</Typography>}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button variant="outlined" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(reason)} fullWidth>Edit</Button>
                          <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(reason.reasonID)} fullWidth>Delete</Button>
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
        <DialogTitle>{editingReason ? 'Edit Reason' : 'Create Reason'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField fullWidth label="Reason Name" value={formData.reasonName} onChange={(e) => setFormData({ ...formData, reasonName: e.target.value })} required />
              <FormControl fullWidth required>
                <InputLabel>Reason Type</InputLabel>
                <Select value={formData.reasonType} onChange={(e) => setFormData({ ...formData, reasonType: e.target.value })} label="Reason Type">
                  <MenuItem value="PurchaseReturn">Purchase Return</MenuItem>
                  <MenuItem value="Adjustment">Adjustment</MenuItem>
                  <MenuItem value="Disposal">Disposal</MenuItem>
                </Select>
              </FormControl>
              <TextField fullWidth label="Description" multiline rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingReason ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default ReasonMaster;
