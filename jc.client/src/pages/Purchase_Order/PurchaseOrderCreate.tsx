import { useEffect, useState } from "react";
import {
  Container,
  Button,
  Stack,
  Typography,
  Paper,
  Autocomplete,
  TextField,
  Box,
} from "@mui/material";
import {
  supplierAPI,
  productAPI,
  purchaseOrderTypeAPI,
  purchaseOrderAPI,
} from "../../services/api";
import type { Supplier, Product, PurchaseOrderType } from "../../types";
import { Add, Delete } from "@mui/icons-material";

export interface PurchaseOrderItemForm {
  productID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}

export default function PurchaseOrderCreate() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [types, setTypes] = useState<PurchaseOrderType[]>([]);

  const [supplierID, setSupplierID] = useState(0);
  const [typeID, setTypeID] = useState(0);
  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [items, setItems] = useState<PurchaseOrderItemForm[]>([]);

  const addItem = () =>
    setItems((p) => [
      ...p,
      { productID: 0, qtyOrderedBase: 1, pricePerUnit: 0 },
    ]);

  const removeItem = (i: number) =>
    setItems((p) => p.filter((_, idx) => idx !== i));

  useEffect(() => {
    supplierAPI.getAll().then(setSuppliers);
    productAPI.getAll().then(setProducts);
    purchaseOrderTypeAPI.getAll().then(setTypes);
  }, []);

  const handleSubmit = async () => {
    await purchaseOrderAPI.create({
      supplierID,
      purchaseOrderTypeID: typeID,
      orderDate: new Date(orderDate).toISOString(),
      status: "Draft",
      details: items,
    });
    alert("PO Created");
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4">Create Purchase Order</Typography>

        <Stack spacing={3}>
          {/* HEADER */}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>
              <Autocomplete
                options={suppliers}
                getOptionLabel={(o) => o.supplierName}
                value={
                  suppliers.find((s) => s.supplierID === supplierID) || null
                }
                onChange={(_, v) => setSupplierID(v?.supplierID || 0)}
                renderInput={(p) => <TextField {...p} label="Supplier" />}
              />

              <Autocomplete
                options={types}
                getOptionLabel={(o) => o.purchaseOrderTypeName}
                value={
                  types.find((t) => t.purchaseOrderTypeID === typeID) || null
                }
                onChange={(_, v) => setTypeID(v?.purchaseOrderTypeID || 0)}
                renderInput={(p) => <TextField {...p} label="Type" />}
              />

              <TextField
                type="date"
                label="Order Date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>
          </Paper>

          {/* ITEMS */}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography variant="h6">Items</Typography>
                <Button startIcon={<Add />} onClick={addItem}>
                  Add Item
                </Button>
              </Box>

              {items.map((item, i) => (
                <Paper key={i} variant="outlined" sx={{ p: 2 }}>
                  <Stack spacing={2}>
                    <Autocomplete
                      options={products}
                      getOptionLabel={(o) => o.productName}
                      value={
                        products.find((p) => p.productID === item.productID) ||
                        null
                      }
                      onChange={(_, v) =>
                        setItems((p) =>
                          p.map((x, idx) =>
                            idx === i
                              ? {
                                  ...x,
                                  productID: v?.productID || 0,
                                  pricePerUnit: v?.purchase_price || 0,
                                }
                              : x,
                          ),
                        )
                      }
                      renderInput={(p) => <TextField {...p} label="Product" />}
                    />

                    <Stack direction="row" spacing={2}>
                      <TextField
                        label="Qty"
                        type="number"
                        fullWidth
                        value={item.qtyOrderedBase}
                        onChange={(e) =>
                          setItems((p) =>
                            p.map((x, idx) =>
                              idx === i
                                ? { ...x, qtyOrderedBase: +e.target.value }
                                : x,
                            ),
                          )
                        }
                      />

                      <TextField
                        label="Price"
                        type="number"
                        fullWidth
                        value={item.pricePerUnit}
                        onChange={(e) =>
                          setItems((p) =>
                            p.map((x, idx) =>
                              idx === i
                                ? { ...x, pricePerUnit: +e.target.value }
                                : x,
                            ),
                          )
                        }
                      />
                    </Stack>

                    <Button
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => removeItem(i)}
                    >
                      Remove
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Stack>

        <Button variant="contained" size="large" onClick={handleSubmit}>
          Save Purchase Order
        </Button>
      </Stack>
    </Container>
  );
}
