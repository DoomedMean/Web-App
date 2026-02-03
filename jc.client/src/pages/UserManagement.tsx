import { useState, useEffect } from 'react';
import type { User, Role } from '../types';
import { userAPI } from '../services/api';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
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

function UserManagement() {
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({
        UserName: '',
        Password: '',
        RoleID: 1,
        isActive: true,
    });

    const [roles, setRoles] = useState<Role[]>([]);
    const [rolesLoading, setRolesLoading] = useState(false);
    const [rolesError, setRolesError] = useState('');

    useEffect(() => {
        loadUsers();
        loadRoles();
    }, []);

    useEffect(() => {
        if (searchTerm) {
            const filtered = users.filter(u =>
                u.userName.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredUsers(filtered);
        } else {
            setFilteredUsers(users);
        }
    }, [searchTerm, users]);

    useEffect(() => {
        if (!editingUser && roles.length > 0) {
            const exists = roles.some(r => r.roleID === formData.RoleID);
            if (!exists) {
                setFormData(prev => ({ ...prev, RoleID: roles[0].roleID }));
            }
        }
    }, [roles, editingUser, formData.RoleID]);

    const loadUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await userAPI.getAll();
            setUsers(data);
            setFilteredUsers(data);
        } catch (err: unknown) {
            setError('Failed to load users');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadRoles = async () => {
        setRolesLoading(true);
        setRolesError('');
        try {
            const data = await userAPI.getRoles();
            setRoles(data);
        } catch (err: unknown) {
            setRolesError('Failed to load roles');
            console.error(err);
        } finally {
            setRolesLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingUser(null);
        setFormData({
            UserName: '',
            Password: '',
            RoleID: roles.length > 0 ? roles[0].roleID : 1,
            isActive: true,
        });
        setShowModal(true);
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setFormData({
            UserName: user.userName,
            Password: '',
            RoleID: user.roleID,
            isActive: user.isActive,
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            await userAPI.delete(id);
            await loadUsers();
        } catch (err: unknown) {
            setError('Failed to delete user');
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const userData = {
                ...formData
            };

            if (editingUser) {
                if (!formData.Password) {
                    delete (userData as Partial<typeof userData>).Password;
                }
                await userAPI.update(editingUser.userID, userData);
            } else {
                await userAPI.create(userData);
            }

            setShowModal(false);
            await loadUsers();
        } catch (err: unknown) {
            setError('Failed to save user');
            console.error(err);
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
                    <Typography variant="h4" component="h1" sx={{ flex: { sm: 1 } }}>
                        User Management
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={handleCreate}
                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                    >
                        Create User
                    </Button>
                </Toolbar>

                {error && (
                    <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                        {error}
                    </Alert>
                )}
                {rolesError && (
                    <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                        {rolesError}
                    </Alert>
                )}

                <Box sx={{ mt: 3, mb: 3 }}>
                    <TextField
                        fullWidth
                        placeholder="Search by username..."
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
                            <Typography>Loading users...</Typography>
                        </Stack>
                    </Box>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Username</TableCell>
                                        <TableCell>Role</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredUsers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">
                                                <Typography color="text.secondary" sx={{ py: 3 }}>
                                                    No users found
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <TableRow key={user.userID} hover>
                                                <TableCell>{user.userName}</TableCell>
                                                <TableCell>{user.roleID}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={user.isActive ? 'Active' : 'Inactive'}
                                                        color={user.isActive ? 'success' : 'default'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => handleEdit(user)}
                                                        size="small"
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        color="error"
                                                        onClick={() => handleDelete(user.userID)}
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
                            {filteredUsers.length === 0 ? (
                                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                                    No users found
                                </Typography>
                            ) : (
                                <Stack spacing={2}>
                                    {filteredUsers.map((user) => (
                                        <Card key={user.userID} variant="outlined">
                                            <CardContent>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                    <Box>
                                                        <Typography variant="caption" color="text.secondary">
                                                            #{user.userID}
                                                        </Typography>
                                                        <Typography variant="h6">
                                                            {user.userName}
                                                        </Typography>
                                                    </Box>
                                                    <Chip
                                                        label={user.isActive ? 'Active' : 'Inactive'}
                                                        color={user.isActive ? 'success' : 'default'}
                                                        size="small"
                                                    />
                                                </Box>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Role ID: {user.roleID}
                                                </Typography>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={<EditIcon />}
                                                        onClick={() => handleEdit(user)}
                                                        fullWidth
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        variant="outlined"
                                                        color="error"
                                                        size="small"
                                                        startIcon={<DeleteIcon />}
                                                        onClick={() => handleDelete(user.userID)}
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

            {/* Modal Dialog */}
            <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingUser ? 'Edit User' : 'Create User'}
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        <Stack spacing={3}>
                            <TextField
                                fullWidth
                                label="Username"
                                value={formData.UserName}
                                onChange={(e) => setFormData({ ...formData, UserName: e.target.value })}
                                required
                            />

                            {!editingUser && (
                                <TextField
                                    fullWidth
                                    label={editingUser ? 'Password (leave blank to keep current)' : 'Password'}
                                    type="password"
                                    value={formData.Password}
                                    onChange={(e) => setFormData({ ...formData, Password: e.target.value })}
                                    required={!editingUser}
                                />
                            )}

                            <FormControl fullWidth required>
                                <InputLabel>Role</InputLabel>
                                <Select
                                    value={roles.length > 0 ? String(formData.RoleID) : ''}
                                    onChange={(e) => setFormData({ ...formData, RoleID: parseInt(e.target.value, 10) })}
                                    label="Role"
                                >
                                    {rolesLoading ? (
                                        <MenuItem value="">Loading roles...</MenuItem>
                                    ) : roles.length > 0 ? (
                                        roles.map((r) => (
                                            <MenuItem key={r.roleID} value={String(r.roleID)}>
                                                {r.roleName}
                                            </MenuItem>
                                        ))
                                    ) : (
                                        <MenuItem value="" disabled>
                                            No roles available
                                        </MenuItem>
                                    )}
                                </Select>
                            </FormControl>

                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    />
                                }
                                label="Active"
                            />
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="contained">
                            {editingUser ? 'Update' : 'Create'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Container>
    );
}

export default UserManagement;
