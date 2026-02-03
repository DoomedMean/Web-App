import { useState, useEffect } from 'react';
import type { Location } from '../types';
import { locationAPI } from '../services/api';
import {
  Box, Container, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, Chip, IconButton, Alert, CircularProgress, FormControlLabel,
  Checkbox, Toolbar, Card, CardContent, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';

function LocationMaster() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    locationCode: '',
    locationName: '',
    description: '',
    isActive: true,
  });

  useEffect(() => { loadLocations(); }, []);
  useEffect(() => {
    const filtered = searchTerm
      ? locations.filter(l => l.locationCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          l.locationName.toLowerCase().includes(searchTerm.toLowerCase()))
      : locations;
    setFilteredLocations(filtered);
  }, [searchTerm, locations]);

  const loadLocations = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await locationAPI.getAll();
      setLocations(data);
      setFilteredLocations(data);
    } catch (err) {
      setError('Failed to load locations');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingLocation(null);
    setFormData({ locationCode: '', locationName: '', description: '', isActive: true });
    setShowModal(true);
  };

  const handleEdit = (location: Location) => {
    setEditingLocation(location);
    setFormData({
      locationCode: location.locationCode,
      locationName: location.locationName,
      description: location.description || '',
      isActive: location.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      await locationAPI.delete(id);
      await loadLocations();
    } catch (err) {
      setError('Failed to delete location');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const locationData = { ...formData, createdBy: user.userName || 'system', updatedBy: user.userName || 'system' };
      if (editingLocation?.locationID) {
        await locationAPI.update(editingLocation.locationID, locationData);
      } else {
        await locationAPI.create(locationData);
      }
      setShowModal(false);
      await loadLocations();
    } catch (err) {
      setError('Failed to save location');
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
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>Location Master</Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={handleCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create Location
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
                    <TableCell>Code</TableCell><TableCell>Location Name</TableCell><TableCell>Description</TableCell>
                    <TableCell>Status</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredLocations.length === 0 ? (
                    <TableRow><TableCell colSpan={5} align="center"><Typography color="text.secondary" sx={{ py: 3 }}>No locations found</Typography></TableCell></TableRow>
                  ) : (
                    filteredLocations.map((location) => (
                      <TableRow key={location.locationID} hover>
                        <TableCell>{location.locationCode}</TableCell>
                        <TableCell>{location.locationName}</TableCell>
                        <TableCell>{location.description || '-'}</TableCell>
                        <TableCell><Chip label={location.isActive ? 'Active' : 'Inactive'} color={location.isActive ? 'success' : 'default'} size="small" /></TableCell>
                        <TableCell align="right">
                          <IconButton color="primary" onClick={() => handleEdit(location)} size="small"><EditIcon /></IconButton>
                          <IconButton color="error" onClick={() => handleDelete(location.locationID)} size="small"><DeleteIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredLocations.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>No locations found</Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredLocations.map((location) => (
                    <Card key={location.locationID} variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">{location.locationCode}</Typography>
                            <Typography variant="h6">{location.locationName}</Typography>
                          </Box>
                          <Chip label={location.isActive ? 'Active' : 'Inactive'} color={location.isActive ? 'success' : 'default'} size="small" />
                        </Box>
                        {location.description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{location.description}</Typography>}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button variant="outlined" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(location)} fullWidth>Edit</Button>
                          <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(location.locationID)} fullWidth>Delete</Button>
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
        <DialogTitle>{editingLocation ? 'Edit Location' : 'Create Location'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField fullWidth label="Location Code" value={formData.locationCode} onChange={(e) => setFormData({ ...formData, locationCode: e.target.value })} required />
              <TextField fullWidth label="Location Name" value={formData.locationName} onChange={(e) => setFormData({ ...formData, locationName: e.target.value })} required />
              <TextField fullWidth label="Description" multiline rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              <FormControlLabel control={<Checkbox checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />} label="Active" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingLocation ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default LocationMaster;
