import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { StoreCustomerAccount } from "../../../types/ecommerce";
import { storeCustomerAPI } from "../../../services/ecommerce/api";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Toolbar,
  Card,
  CardContent,
  Stack,
  InputAdornment,
  Tooltip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";

export default function StoreCustomerList() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<StoreCustomerAccount[]>([]);
  const [filtered, setFiltered] = useState<StoreCustomerAccount[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCustomers();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    setFiltered(
      customers.filter(
        (c) =>
          c.storeCustomerAccountName.toLowerCase().includes(term) ||
          c.email.toLowerCase().includes(term) ||
          c.phoneNumber.toLowerCase().includes(term),
      ),
    );
  }, [searchTerm, customers]);

  const loadCustomers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await storeCustomerAPI.getAll();
      setCustomers(data);
      setFiltered(data);
    } catch {
      setError("Failed to load store customers.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 3 }}>
        <Toolbar disableGutters sx={{ mb: 2 }}>
          <Typography variant="h5" fontWeight={600} sx={{ flexGrow: 1 }}>
            E-commerce Customers
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/ecommerce/customers/create")}
          >
            New Customer
          </Button>
        </Toolbar>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Search"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 320 }}
              />
            </Stack>
          </CardContent>
        </Card>

        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent>
              <Typography color="text.secondary" align="center">
                No customers found.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Desktop Table */}
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "primary.main" }}>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        #
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Name
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Email
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Phone
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Gender
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ color: "white", fontWeight: 600 }}>
                        Registered
                      </TableCell>
                      <TableCell
                        sx={{ color: "white", fontWeight: 600 }}
                        align="center"
                      >
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filtered.map((c, idx) => (
                      <TableRow key={c.storeCustomerAccountID} hover>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{c.storeCustomerAccountName}</TableCell>
                        <TableCell>{c.email}</TableCell>
                        <TableCell>{c.phoneNumber}</TableCell>
                        <TableCell>{c.sex ? "Male" : "Female"}</TableCell>
                        <TableCell>
                          <Chip
                            label={c.isActive ? "Active" : "Inactive"}
                            color={c.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(c.createdAt).toLocaleDateString("id-ID")}
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="View Detail">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() =>
                                navigate(
                                  `/ecommerce/customers/${c.storeCustomerAccountID}`,
                                )
                              }
                            >
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* Mobile / Tablet Cards */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <Stack spacing={1.5}>
                {filtered.map((c) => (
                  <Card key={c.storeCustomerAccountID} variant="outlined">
                    <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        spacing={1.5}
                      >
                        <Avatar
                          sx={{
                            bgcolor: "primary.main",
                            width: 44,
                            height: 44,
                            fontSize: 18,
                            flexShrink: 0,
                          }}
                        >
                          {c.storeCustomerAccountName.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box flex={1} minWidth={0}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            flexWrap="wrap"
                            mb={0.3}
                          >
                            <Typography fontWeight={600}>
                              {c.storeCustomerAccountName}
                            </Typography>
                            <Chip
                              label={c.isActive ? "Active" : "Inactive"}
                              color={c.isActive ? "success" : "default"}
                              size="small"
                            />
                          </Stack>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                          >
                            {c.email}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={2}
                            mt={0.5}
                            flexWrap="wrap"
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Phone:</strong> {c.phoneNumber}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Gender:</strong>{" "}
                              {c.sex ? "Male" : "Female"}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              <strong>Joined:</strong>{" "}
                              {new Date(c.createdAt).toLocaleDateString(
                                "id-ID",
                              )}
                            </Typography>
                          </Stack>
                        </Box>
                        <Tooltip title="View Detail">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() =>
                              navigate(
                                `/ecommerce/customers/${c.storeCustomerAccountID}`,
                              )
                            }
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Container>
  );
}
