import { useState, useEffect } from 'react';
import type { Role } from '../types';
import { userAPI } from '../services/api';
import {
  Box, Container, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, IconButton, Alert, CircularProgress, Toolbar, Card, CardContent, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';

function RoleMaster() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({ roleName: '', description: '' });

  useEffect(() => { loadRoles(); }, []);
  useEffect(() => {
    const filtered = searchTerm
      ? roles.filter(r => r.roleName.toLowerCase().includes(searchTerm.toLowerCase()))
      : roles;
    setFilteredRoles(filtered);
  }, [searchTerm, roles]);

  const loadRoles = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await roleAPI.getAll();
      setRoles(data);
      setFilteredRoles(data);
    } catch (err) {
      setError('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingRole(null);
    setFormData({ roleName: '', description: '' });
    setShowModal(true);
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setFormData({ roleName: role.roleName, description: role.description || '' });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      await roleAPI.delete(id);
      await loadRoles();
    } catch (err) {
      setError('Failed to delete role');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const roleData = { ...formData, updatedBy: user.userName || 'system' };
      if (editingRole?.roleID) {
        await roleAPI.update(editingRole.roleID, roleData);
      } else {
        await roleAPI.create(roleData);
      }
      setShowModal(false);
      await loadRoles();
    } catch (err) {
      setError('Failed to save role');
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
          <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>Role Master</Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={handleCreate}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create Role
          </Button>
        </Toolbar>
        {error && <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>}
        <Box sx={{ mt: 3, mb: 3 }}>
          <TextField fullWidth placeholder="Search by role name..." value={searchTerm}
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
                    <TableCell>Role Name</TableCell><TableCell>Description</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRoles.length === 0 ? (
                    <TableRow><TableCell colSpan={3} align="center"><Typography color="text.secondary" sx={{ py: 3 }}>No roles found</Typography></TableCell></TableRow>
                  ) : (
                    filteredRoles.map((role) => (
                      <TableRow key={role.roleID} hover>
                        <TableCell>{role.roleName}</TableCell>
                        <TableCell>{role.description || '-'}</TableCell>
                        <TableCell align="right">
                          <IconButton color="primary" onClick={() => handleEdit(role)} size="small"><EditIcon /></IconButton>
                          <IconButton color="error" onClick={() => handleDelete(role.roleID)} size="small"><DeleteIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              {filteredRoles.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>No roles found</Typography>
              ) : (
                <Stack spacing={2}>
                  {filteredRoles.map((role) => (
                    <Card key={role.roleID} variant="outlined">
                      <CardContent>
                        <Typography variant="h6" sx={{ mb: 1 }}>{role.roleName}</Typography>
                        {role.description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{role.description}</Typography>}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button variant="outlined" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(role)} fullWidth>Edit</Button>
                          <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(role.roleID)} fullWidth>Delete</Button>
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
        <DialogTitle>{editingRole ? 'Edit Role' : 'Create Role'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={3}>
              <TextField fullWidth label="Role Name" value={formData.roleName} onChange={(e) => setFormData({ ...formData, roleName: e.target.value })} required />
              <TextField fullWidth label="Description" multiline rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingRole ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}

export default RoleMaster;
