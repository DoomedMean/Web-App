import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Button,
  Stack,
  Typography,
  Paper,
  Autocomplete,
  TextField,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useTheme,
  useMediaQuery,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Add, Delete, Download, UploadFile } from "@mui/icons-material";
import ExcelJS from "exceljs";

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
  ProductUoM,
} from "../../types/master";
import type { PurchaseOrder, PurchaseOrderDetail } from "../../types/purchase";

import { showNotification } from "../../utils/notifications";

interface PurchaseOrderItemForm {
  productID: number;
  uomID: number;
  qtyOrdered: string;
  pricePerOrder: string;
}

interface Props {
  mode: "create" | "edit" | "view";
  purchaseOrder?: PurchaseOrder;
}

export default function PurchaseOrderForm({ mode, purchaseOrder }: Props) {
  const navigate = useNavigate();
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [types, setTypes] = useState<PurchaseOrderType[]>([]);
  const [items, setItems] = useState<PurchaseOrderItemForm[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);

  const [form, setForm] = useState({
    supplierID: 0,
    purchaseOrderTypeID: 0,
    orderDate: new Date().toISOString().split("T")[0],
    status: "Approved",
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    supplierAPI.getAll().then(setSuppliers);
    productAPI.GetAllListName().then(setProducts);
    purchaseOrderTypeAPI.getAll().then(setTypes);
  }, []);

  useEffect(() => {
    if (
      (mode === "edit" || mode === "view") &&
      purchaseOrder &&
      products.length > 0
    ) {
      const mappedItems: PurchaseOrderItemForm[] =
        purchaseOrder.details?.map((d: PurchaseOrderDetail) => {
          return {
            productID: d.productID,
            uomID: d.uomOrderID,
            qtyOrdered: d.qtyOrdered?.toString() || "0",
            pricePerOrder: d.pricePerOrder?.toString() || "0",
          };
        }) || [];

      setItems(mappedItems);
    }
  }, [mode, purchaseOrder, products]);

  /* ================= EXCEL IMPORT ================= */

  const importItemsFromExcel = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const sheet = workbook.getWorksheet("PO");
    if (!sheet) throw new Error("Sheet 'PO' not found");

    const result: PurchaseOrderItemForm[] = [];

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      const productCode = String(row.getCell(1).value ?? "").trim();
      const qty = String(row.getCell(3).value ?? "0").trim();
      const uomID = Number(row.getCell(4).value ?? 0);
      const price = String(row.getCell(5).value ?? "0").trim();

      const product = products.find((p) => p.productCode === productCode);

      if (!product || Number(qty) <= 0) return;

      result.push({
        productID: product.productID,
        uomID: uomID,
        qtyOrdered: qty,
        pricePerOrder: price,
      });
    });

    setItems(result);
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
        title: "Template Error",
        message: err.message,
        type: "error",
        allowDismiss: false,
      });
    }
  };

  /* ================= CALCULATION ================= */

  const totalAmount = useMemo(() => {
    return items.reduce(
      (sum, i) =>
        sum +
        (parseFloat(i.qtyOrdered) || 0) * (parseFloat(i.pricePerOrder) || 0),
      0,
    );
  }, [items]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.supplierID === 0)
      return showNotification({
        title: "Validation",
        message: "Supplier required",
        type: "error",
        allowDismiss: false,
      });

    if (form.purchaseOrderTypeID === 0)
      return showNotification({
        title: "Validation",
        message: "PO Type required",
        type: "error",
        allowDismiss: false,
      });

    let cleanedDetails = items
      .filter((u) => u.uomID > 0 && u.productID > 0)
      .map((u) => ({
        ...u,
        qtyOrdered: Number(u.qtyOrdered) || 0,
        pricePerOrder: Number(u.pricePerOrder) || 0,
      }))
      .filter((u) => u.qtyOrdered > 0);

    const payload = {
      ...form,
      details: cleanedDetails,
    };

    try {
      if (mode === "create") {
        await purchaseOrderAPI.create(payload);
      } else {
        await purchaseOrderAPI.update(purchaseOrder!.purchaseOrderID!, payload);
      }

      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: err.response?.data?.message || "Failed",
        type: "error",
        allowDismiss: false,
      });
    }
  };

  const addItem = () =>
    setItems((p) => [
      ...p,
      {
        productID: 0,
        uomID: 0,
        qtyOrdered: "1",
        pricePerOrder: "0",
      },
    ]);

  const removeItem = (i: number) =>
    setItems((p) => p.filter((_, idx) => idx !== i));

  /* ================= UI ================= */

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4">
          {mode === "create"
            ? "Create Purchase Order"
            : mode === "edit"
              ? "Edit Purchase Order"
              : "Purchase Order Detail"}
        </Typography>

        {/* HEADER */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            {mode !== "create" && (
              <TextField
                type="text"
                label="Purchase Order No."
                value={purchaseOrder?.purchaseOrderNo}
                disabled={true}
              />
            )}

            {isView ? (
              <>
                <TextField
                  label="Supplier"
                  value={purchaseOrder?.supplierName || ""}
                  disabled
                />

                <TextField
                  label="PO Type"
                  value={purchaseOrder?.purchaseOrderTypeName || ""}
                  disabled
                />
              </>
            ) : (
              <>
                <Autocomplete
                  options={suppliers}
                  getOptionLabel={(o) => o.supplierName}
                  value={
                    suppliers.find((s) => s.supplierID === form.supplierID) ||
                    null
                  }
                  onChange={(_, v) =>
                    setForm({ ...form, supplierID: v?.supplierID || 0 })
                  }
                  renderInput={(p) => <TextField {...p} label="Supplier" />}
                  disabled={isView}
                />
                <Autocomplete
                  options={types}
                  getOptionLabel={(o) => o.purchaseOrderTypeName}
                  value={
                    types.find(
                      (t) => t.purchaseOrderTypeID === form.purchaseOrderTypeID,
                    ) || null
                  }
                  onChange={(_, v) =>
                    setForm({
                      ...form,
                      purchaseOrderTypeID: v?.purchaseOrderTypeID || 0,
                    })
                  }
                  renderInput={(p) => <TextField {...p} label="PO Type" />}
                  disabled={isView}
                />
              </>
            )}

            <TextField
              type="date"
              label="Order Date"
              value={form.orderDate}
              onChange={(e) => setForm({ ...form, orderDate: e.target.value })}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              disabled={isView}
            />
          </Stack>
        </Paper>

        {/* ITEMS */}
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="h6">Items</Typography>

              {!isView && (
                <Stack direction="row" spacing={1}>
                  {isMobile ? (
                    <>
                      <Tooltip title="Download Template">
                        <IconButton color="primary" onClick={downloadTemplate}>
                          <Download />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Import from Excel">
                        <IconButton
                          color="primary"
                          disabled={true}
                          component="label"
                        >
                          <UploadFile />
                          <input
                            hidden
                            type="file"
                            accept=".xlsx"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              await importItemsFromExcel(file);
                              e.target.value = ""; // reset input
                            }}
                          />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Add Item">
                        <IconButton color="primary" onClick={addItem}>
                          <Add />
                        </IconButton>
                      </Tooltip>
                    </>
                  ) : (
                    <>
                      <Button onClick={downloadTemplate}>
                        Download Template
                      </Button>

                      <Button
                        component="label"
                        variant="outlined"
                        disabled={true}
                      >
                        Import Excel
                        <input
                          hidden
                          type="file"
                          accept=".xlsx"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await importItemsFromExcel(file);
                            e.target.value = ""; // reset input
                          }}
                        />
                      </Button>

                      <Button startIcon={<Add />} onClick={addItem}>
                        Add Item
                      </Button>
                    </>
                  )}
                </Stack>
              )}
            </Box>

            {items.map((item, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 2 }}>
                <Stack spacing={2}>
                  <Autocomplete
                    options={products.filter(
                      (p) => !items.some((it) => it.productID === p.productID),
                    )}
                    getOptionLabel={(o: Product) => o.productName}
                    value={
                      products.find((p) => p.productID === item.productID) ||
                      null
                    }
                    onChange={(_, v) => {
                      if (!v) return;
                      setItems((p) =>
                        p.map((x, idx) =>
                          idx === i
                            ? {
                                ...x,
                                productID: v?.productID || 0,
                                uomID: v?.baseUomID || 0,
                                pricePerOrder: "0",
                              }
                            : x,
                        ),
                      );
                      productAPI.getById(v.productID).then((data) => {
                        setProducts((p) =>
                          p.map((x) =>
                            x.productID === v.productID
                              ? { ...x, productUoMs: data.productUoMs }
                              : x,
                          ),
                        );
                        setItems((p) =>
                          p.map((x) =>
                            x.productID === v.productID
                              ? {
                                  ...x,
                                  pricePerOrder:
                                    data.productUoMs
                                      .find((u) => u.uomID === v.baseUomID)
                                      ?.purchase_price?.toString() || "0",
                                }
                              : x,
                          ),
                        );
                      });
                    }}
                    renderInput={(p) => <TextField {...p} label="Product" />}
                    disabled={isView}
                  />

                  {isView ? (
                    <TextField
                      label="UoM"
                      value={
                        purchaseOrder?.details?.find(
                          (d) => d.productID === item.productID,
                        )?.uomOrderName || ""
                      }
                      disabled
                    />
                  ) : (
                    <Autocomplete
                      options={
                        products.find((p) => p.productID === item.productID)
                          ?.productUoMs || []
                      }
                      getOptionLabel={(o) => o.uomName}
                      value={
                        products
                          .find((p: Product) => p.productID === item.productID)
                          ?.productUoMs.find(
                            (u: ProductUoM) => u.uomID === item.uomID,
                          ) || null
                      }
                      onChange={(_, v) =>
                        setItems((prev) =>
                          prev.map((x, idx) =>
                            idx === i
                              ? {
                                  ...x,
                                  uomID: v?.uomID || 0,
                                  pricePerOrder:
                                    v?.purchase_price?.toString() || "0",
                                }
                              : x,
                          ),
                        )
                      }
                      renderInput={(p) => <TextField {...p} label="UoM" />}
                      disabled={!item.productID}
                      sx={{
                        display: item.productID ? "block" : "none",
                      }}
                    />
                  )}

                  <Stack direction="row" spacing={2}>
                    <TextField
                      label="Qty"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={item.qtyOrdered}
                      disabled={isView}
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-", ","].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^\d.]/g, "");

                        setItems((p) =>
                          p.map((x, idx) =>
                            idx === i
                              ? {
                                  ...x,
                                  qtyOrdered: value,
                                }
                              : x,
                          ),
                        );
                      }}
                      sx={{
                        display: item.productID ? "block" : "none",
                      }}
                    />

                    <TextField
                      label="Price (@UoM)"
                      type="text"
                      inputMode="numeric"
                      slotProps={{
                        htmlInput: {
                          maxLength: 18,
                        },
                      }}
                      fullWidth
                      value={item.pricePerOrder}
                      disabled={isView}
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-", ","].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^\d.]/g, "");
                        setItems((p) =>
                          p.map((x, idx) =>
                            idx === i
                              ? {
                                  ...x,
                                  pricePerOrder: value,
                                }
                              : x,
                          ),
                        );
                      }}
                      sx={{
                        display: item.productID ? "block" : "none",
                      }}
                    />
                  </Stack>

                  {isView ? (
                    <TextField
                      label="Qty Received"
                      value={
                        purchaseOrder?.details?.find(
                          (d) => d.productID === item.productID,
                        )?.qtyReceipt || 0
                      }
                      disabled
                    />
                  ) : null}

                  {!isView && (
                    <Button
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => removeItem(i)}
                    >
                      Remove
                    </Button>
                  )}
                </Stack>
              </Paper>
            ))}

            <Typography variant="h6">
              Total: Rp {totalAmount.toLocaleString("en-ID")}
            </Typography>
          </Stack>
        </Paper>

        {!isView && (
          <Button variant="contained" size="large" onClick={handleSubmit}>
            Save Purchase Order
          </Button>
        )}

        <Button
          variant="contained"
          size="large"
          color="inherit"
          onClick={() => navigate("/purchase-orders")}
        >
          Back to List
        </Button>
      </Stack>

      <Dialog open={openSuccess} onClose={() => setOpenSuccess(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Purchase Order saved successfully.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSuccess(false)}>Stay</Button>
          <Button
            variant="contained"
            onClick={() => navigate("/purchase-orders")}
          >
            Go to List
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
