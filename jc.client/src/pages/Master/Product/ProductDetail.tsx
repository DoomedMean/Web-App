import { useEffect, useState } from "react";
import { Container, Typography, Stack } from "@mui/material";
import { useParams } from "react-router-dom";
import { productAPI } from "../../../services/master/api";
import ProductForm from "./ProductForm";
import type { Product } from "../../../types/master";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product>();

  useEffect(() => {
    if (id) {
      productAPI.getById(+id).then(setProduct);
    }
  }, [id]);

  if (!product) return null;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4">Product Detail</Typography>
        <ProductForm mode="view" product={product} />
      </Stack>
    </Container>
  );
}
