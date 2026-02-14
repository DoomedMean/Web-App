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
} from "../../services/master/api";
import { purchaseOrderAPI } from "../../services/purchase/api";
import type {
  Supplier,
  Product,
  PurchaseOrderType,
} from "../../types/master/index";
import { Add, Delete } from "@mui/icons-material";
import ExcelJS from "exceljs";
import { showNotification } from "../../utils/notifications";

export interface PurchaseOrderItemForm {
  productID: number;
  productCode: string;
  productName: string;
  uomID: number;
  qtyOrderedBase: number;
  pricePerUnit: number;
}

/* =======================
   EXCEL IMPORT FUNCTION
======================= */
async function importItemsFromExcel(
  file: File,
  products: Product[],
): Promise<PurchaseOrderItemForm[]> {
  if (!file.name.endsWith(".xlsx")) {
    throw new Error("File must be with .xlsx extension");
  }

  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const sheet = workbook.getWorksheet("PO");
  if (!sheet) {
    throw new Error("Sheet 'PO' not found in the Excel file");
  }

  const result: PurchaseOrderItemForm[] = [];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // skip header

    const productCode = String(row.getCell(1).value ?? "").trim();
    const productName = String(row.getCell(2).value ?? "").trim();
    const qtyInput = Number(row.getCell(3).value ?? 0);
    const uom = Number(row.getCell(4).value ?? 0);
    const price = Number(row.getCell(5).value ?? 0);

    if (!productCode || qtyInput <= 0) return;

    const product = products.find(
      (p) => p.productCode === productCode || p.productName === productName,
    );
    if (!product) return;

    result.push({
      productID: product.productID,
      productCode: productCode,
      productName: productName,
      uomID: uom,
      qtyOrderedBase: qtyInput,
      pricePerUnit: price || 0,
    });
  });

  return result;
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
      {
        productID: 0,
        productCode: "",
        productName: "",
        uomID: 0,
        qtyOrderedBase: 1,
        pricePerUnit: 0,
      },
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
    showNotification({
      title: "PO Created",
      message: "Purchase Order has been successfully created.",
      type: "success",
      allowDismiss: true,
    });
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch("/api/PurchaseOrder/excel-template");
      if (!response.ok) throw new Error("Template Not Found");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Items_Template.xlsx";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      showNotification({
        title: "File Not Found on Server",
        message: err.message,
        type: "error",
        allowDismiss: false,
      });
    }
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

                <Stack direction="row" spacing={1}>
                  <Button onClick={downloadTemplate}>Download Template</Button>

                  <Button component="label" variant="outlined">
                    Import Excel
                    <input
                      hidden
                      type="file"
                      accept=".xlsx"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (!file.name.toLowerCase().endsWith(".xlsx")) {
                          showNotification({
                            title: "Invalid File Type",
                            message: "Only .xlsx files are allowed.",
                            type: "error",
                            allowDismiss: false,
                          });
                          e.target.value = "";
                          return;
                        }

                        try {
                          const imported = await importItemsFromExcel(
                            file,
                            products,
                          );
                          setItems(imported);
                        } catch (err: any) {
                          showNotification({
                            title: "Import Error",
                            message: err.message,
                            type: "error",
                            allowDismiss: false,
                          });
                        }
                      }}
                    />
                  </Button>

                  <Button startIcon={<Add />} onClick={addItem}>
                    Add Item
                  </Button>
                </Stack>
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
