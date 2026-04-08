import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { CreateStoreCustomerDto } from "../../../types/ecommerce";
import { storeCustomerAPI } from "../../../services/ecommerce/api";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Alert,
  Card,
  CardContent,
  Grid,
  Stack,
  MenuItem,
  Divider,
  CircularProgress,
} from "@mui/material";
import { ArrowBack as BackIcon, Save as SaveIcon } from "@mui/icons-material";

const initialForm: CreateStoreCustomerDto = {
  name: "",
  email: "",
  password: "",
  phoneNumber: "",
  birthPlace: "",
  birthDate: "",
  address: "",
  gender: "L",
};

export default function StoreCustomerCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateStoreCustomerDto>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (field: keyof CreateStoreCustomerDto, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (
      !form.name ||
      !form.email ||
      !form.password ||
      !form.phoneNumber ||
      !form.birthPlace ||
      !form.birthDate ||
      !form.address
    ) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await storeCustomerAPI.create(form);
      setSuccess("Customer registered successfully.");
      setTimeout(() => navigate("/ecommerce/customers"), 1200);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to register customer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 3 }}>
        <Stack direction="row" alignItems="center" spacing={2} mb={3}>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate("/ecommerce/customers")}
          >
            Back
          </Button>
          <Typography variant="h5" fontWeight={600}>
            Register New Customer
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Customer Information
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Full Name *"
                  fullWidth
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Email *"
                  type="email"
                  fullWidth
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Password *"
                  type="password"
                  fullWidth
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Phone Number *"
                  fullWidth
                  value={form.phoneNumber}
                  onChange={(e) => handleChange("phoneNumber", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Birth Place *"
                  fullWidth
                  value={form.birthPlace}
                  onChange={(e) => handleChange("birthPlace", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Birth Date *"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={form.birthDate}
                  onChange={(e) => handleChange("birthDate", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Gender *"
                  select
                  fullWidth
                  value={form.gender}
                  onChange={(e) => handleChange("gender", e.target.value)}
                >
                  <MenuItem value="L">Male</MenuItem>
                  <MenuItem value="P">Female</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Address *"
                  fullWidth
                  multiline
                  rows={3}
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                />
              </Grid>
            </Grid>

            <Stack direction="row" justifyContent="flex-end" mt={3} spacing={2}>
              <Button
                variant="outlined"
                onClick={() => navigate("/ecommerce/customers")}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                startIcon={
                  loading ? <CircularProgress size={16} /> : <SaveIcon />
                }
                onClick={handleSubmit}
                disabled={loading}
              >
                Register
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}
