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
  InputAdornment,
  Tooltip,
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
        ) : (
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
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No customers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((c, idx) => (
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
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Container>
  );
}
