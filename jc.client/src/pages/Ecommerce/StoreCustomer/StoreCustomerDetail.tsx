import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { StoreCustomerAccount } from "../../../types/ecommerce";
import { storeCustomerAPI } from "../../../services/ecommerce/api";
import {
  Box,
  Container,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { ArrowBack as BackIcon } from "@mui/icons-material";

export default function StoreCustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<StoreCustomerAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    storeCustomerAPI
      .getById(id)
      .then(setCustomer)
      .catch(() => setError("Failed to load customer detail."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      </Container>
    );

  if (!customer) return null;

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 3 }}>
        <Stack direction="row" alignItems="center" spacing={2} mb={3}>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate("/ecommerce/customers")}
          >
            Back
          </Button>
          <Typography variant="h5" fontWeight={600}>
            Customer Detail
          </Typography>
        </Stack>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Personal Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Full Name
                </Typography>
                <Typography fontWeight={500}>
                  {customer.storeCustomerAccountName}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Email
                </Typography>
                <Typography>{customer.email}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Phone Number
                </Typography>
                <Typography>{customer.phoneNumber}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Gender
                </Typography>
                <Typography>{customer.sex ? "Male" : "Female"}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Birth Place
                </Typography>
                <Typography>{customer.birthPlace}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Birth Date
                </Typography>
                <Typography>
                  {customer.birthDate
                    ? new Date(customer.birthDate).toLocaleDateString("id-ID")
                    : "-"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Status
                </Typography>
                <Box>
                  <Chip
                    label={customer.isActive ? "Active" : "Inactive"}
                    color={customer.isActive ? "success" : "default"}
                    size="small"
                  />
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Registered At
                </Typography>
                <Typography>
                  {new Date(customer.createdAt).toLocaleString("id-ID")}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Account ID
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ wordBreak: "break-all" }}
                >
                  {customer.storeCustomerAccountID}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Saved Addresses
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {!customer.storeCustomerAddresses ||
            customer.storeCustomerAddresses.length === 0 ? (
              <Typography color="text.secondary">
                No addresses saved.
              </Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>Address</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customer.storeCustomerAddresses.map((addr, idx) => (
                      <TableRow key={addr.storeCustomerAddressID}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{addr.address ?? "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={addr.isActive ? "Active" : "Inactive"}
                            color={addr.isActive ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}
