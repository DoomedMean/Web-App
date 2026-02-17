import { Container, Typography, Stack } from "@mui/material";
import ProductForm from "./ProductForm";

export default function ProductCreate() {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4">Create Product</Typography>
        <ProductForm mode="create" />
      </Stack>
    </Container>
  );
}
