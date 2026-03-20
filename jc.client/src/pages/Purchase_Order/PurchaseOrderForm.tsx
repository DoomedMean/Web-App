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
  reasonAPI,
} from "../../services/master/api";
import { purchaseOrderAPI } from "../../services/purchase/api";
import { usePermissions } from "../../hooks/usePermissions";

import type {
  Supplier,
  Product,
  PurchaseOrderType,
  ProductUoM,
  Reason,
} from "../../types/master";
import type { PurchaseOrder, PurchaseOrderDetail } from "../../types/purchase";

import { showNotification } from "../../utils/notifications";
import { excelAPI } from "../../services/shared.api";
import { downloadFile } from "../../utils/Excel";

interface PurchaseOrderItemForm {
  productID: number;
  uomID: number;
  qtyOrdered: string;
  pricePerUom: string;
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

  // Permission checks
  const { canAdd, canUpdate } = usePermissions();
  const hasAddPermission = canAdd("PurchaseOrder");
  const hasUpdatePermission = canUpdate("PurchaseOrder");

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [types, setTypes] = useState<PurchaseOrderType[]>([]);
  const [items, setItems] = useState<PurchaseOrderItemForm[]>([]);
  const [openSuccess, setOpenSuccess] = useState(false);
  const [id, setId] = useState<number | null>(null);
  const [reasons, setReason] = useState<Reason[]>([]);
  const [voidConfirmation, setVoidConfirmation] = useState(false);
  const [voidForm, setVoidForm] = useState({
    reasonID: 0,
    description: "",
  });

  const [form, setForm] = useState({
    supplierID: 0,
    purchaseOrderTypeID: 0,
    orderDate: new Date().toISOString().split("T")[0],
    status: "Approve",
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    supplierAPI.getAll().then(setSuppliers);
    productAPI.getAll().then(setProducts);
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
            pricePerUom: d.pricePerUom?.toString() || "0",
          };
        }) || [];
      reasonAPI.getAll().then(setReason);

      setItems(mappedItems);
    }
  }, [mode, purchaseOrder, products]);

  /* ================= EXCEL IMPORT ================= */

  const importItemsFromExcel = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const sheet = workbook.getWorksheet("PO-SO");
    if (!sheet) {
      showNotification({
        title: "Import Error",
        message: "Please ensure the Excel file is using the provided template.",
        type: "error",
        allowDismiss: false,
      });
      return;
    }

    const headerRow = sheet.getRow(1);

    const headers = [
      String(headerRow.getCell(1).value ?? "")
        .trim()
        .toLowerCase(),
      String(headerRow.getCell(2).value ?? "")
        .trim()
        .toLowerCase(),
      String(headerRow.getCell(3).value ?? "")
        .trim()
        .toLowerCase(),
      String(headerRow.getCell(4).value ?? "")
        .trim()
        .toLowerCase(),
      String(headerRow.getCell(5).value ?? "")
        .trim()
        .toLowerCase(),
    ];

    for (const header of [
      "product name",
      "uom name",
      "qty",
      "purchase price",
      "selling price",
    ]) {
      if (!headers.includes(header)) {
        showNotification({
          title: "Import Error",
          message: `Please ensure the Excel file is using the provided template.`,
          type: "error",
          allowDismiss: false,
        });
        return;
      }
    }

    // const result: {
    //   productID: number;
    //   uomID: number;
    //   uomName: string;
    //   qtyOrdered: string;
    //   pricePerUom: string;
    // }[] = [];

    // const productIDImport: number[] = []; // to track which product details need to be fetched for UoM mapping
    const result: PurchaseOrderItemForm[] = [];

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      const productName = String(row.getCell(1).value ?? "").trim();
      const uomName = String(row.getCell(2).value ?? "").trim();
      const qty = String(row.getCell(3).value ?? "0").trim();
      const purchasePrice = String(row.getCell(4).value ?? "0").trim();

      const product = productNameMap.get(productName.toLowerCase());

      if (!product || Number(qty) <= 0) return;

      const uomID =
        product.productUoMs.find(
          (u) => u.uomName.toLowerCase() === uomName.trim().toLowerCase(),
        )?.uomID || 0;

      // const uomID =
      //   uomList.find(
      //     (u) => u.uomName.toLowerCase() === uomName.trim().toLowerCase(),
      //   )?.uomID || 0;

      // productIDImport.push(product.productID);
      result.push({
        productID: product.productID,
        uomID: uomID,
        qtyOrdered: qty,
        pricePerUom:
          purchasePrice ??
          (product.productUoMs
            .find((u) => u.uomID === uomID)
            ?.purchase_price?.toString() ||
            "0"),
      });
    });

    // fetch details for all imported products to get UoM info for mapping
    // const productDetails = await Promise.all(
    //   [...new Set(productIDImport)].map((id) => productAPI.getById(id)),
    // );

    // update products state with imported product details to ensure UoM options are available for newly imported products
    // setProducts((prev) =>
    //   prev.map((p) => {
    //     const found = productDetails.find((d) => d.productID === p.productID);
    //     return found ? { ...p, productUoMs: found.productUoMs } : p;
    //   }),
    // );

    // map imported items to include correct uomID based on imported uomName and fetched product details, then merge with existing items in state (update if product already exists, add if new)
    // result.forEach((item) => {
    //   const product = productDetails.find(
    //     (p) => p.productID === item.productID,
    //   );

    //   item.uomID =
    //     product?.productUoMs.find((u) => u.uomName === item.uomName)?.uomID ||
    //     0;
    // });

    setItems((prev) => {
      const merged = [...prev];

      result.forEach((newItem) => {
        const index = merged.findIndex(
          (i) => i.productID === newItem.productID,
        );

        if (index !== -1) {
          merged[index] = newItem;
        } else {
          merged.push(newItem);
        }
      });

      return merged;
    });
  };

  // const downloadTemplate = async () => {
  //   try {
  //     const response = await fetch("/api/PurchaseOrder/excel-template");
  //     if (!response.ok) throw new Error("Template Not Found");

  //     const blob = await response.blob();
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.download = "Items_Template.xlsx";
  //     link.click();
  //     window.URL.revokeObjectURL(url);
  //   } catch (err: any) {
  //     showNotification({
  //       title: "Template Error",
  //       message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to download template"}`,
  //       type: "error",
  //       allowDismiss: false,
  //     });
  //   }
  // };

  const downloadTemplate = async () => {
    try {
      const response = await excelAPI.getTemplate();
      downloadFile(response);
    } catch (err: any) {
      showNotification({
        title: "Template Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to download template"}`,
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
        (parseFloat(i.qtyOrdered) || 0) * (parseFloat(i.pricePerUom) || 0),
      0,
    );
  }, [items]);

  const productOptions = useMemo(() => {
    return products.filter(
      (p) => !items.some((it) => it.productID === p.productID),
    );
  }, [products]);

  /* ================= CRUD ================= */

  const handleSubmit = async () => {
    if (form.supplierID <= 0)
      return showNotification({
        title: "Validation",
        message: "Supplier required",
        type: "error",
        allowDismiss: false,
      });

    if (form.purchaseOrderTypeID <= 0)
      return showNotification({
        title: "Validation",
        message: "PO Type required",
        type: "error",
        allowDismiss: false,
      });

    for (const item in items) {
      if (items[item].productID <= 0 || items[item].uomID <= 0) {
        let productName =
          productMap.get(items[item].productID)?.productName || "N/A";
        return showNotification({
          title: "Validation",
          message: `Product, UoM, Qty and Price are required for all items.\n (${productName})`,
          type: "error",
          allowDismiss: false,
        });
      }
    }

    let cleanedDetails = items
      .filter((u) => u.uomID > 0 && u.productID > 0)
      .map((u) => ({
        ...u,
        qtyOrdered: Number(u.qtyOrdered) || 0,
        pricePerUom: Number(u.pricePerUom) || 0,
      }))
      .filter((u) => u.qtyOrdered > 0);

    const payload = {
      ...form,
      details: cleanedDetails,
    };
    console.log("Payload", payload);

    try {
      let response;
      if (mode === "create") {
        response = await purchaseOrderAPI.create(payload);
        setId(response!.purchaseOrderID!);
      } else {
        response = await purchaseOrderAPI.update(
          purchaseOrder!.purchaseOrderID!,
          payload,
        );
        setId(purchaseOrder!.purchaseOrderID!);
      }
      setOpenSuccess(true);
    } catch (err: any) {
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to save purchase order"}`,
        type: "error",
        allowDismiss: false,
      });
    }
  };

  const handleVoid = async () => {
    if (!purchaseOrder) return;

    if (purchaseOrder.status !== "Approve")
      return showNotification({
        title: "Validation",
        message: "This transaction has being processed, cannot be voided",
        type: "error",
        allowDismiss: false,
      });

    if (!voidForm.reasonID || voidForm.reasonID <= 0)
      return showNotification({
        title: "Validation",
        message: "Reason is required",
        type: "error",
        allowDismiss: false,
      });

    try {
      await purchaseOrderAPI.void(purchaseOrder!.purchaseOrderID!, voidForm);
      setVoidConfirmation(false);
      showNotification({
        title: "Success",
        message: "Transaction voided",
        type: "success",
      });
      navigate(0);
    } catch (err: any) {
      setVoidConfirmation(false);
      showNotification({
        title: "Error",
        message: `Error ${err.response?.data?.traceId || ""}: ${err.response?.data?.message || "Failed to void purchase order"}`,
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
        pricePerUom: "0",
      },
    ]);

  const removeItem = (i: number) =>
    setItems((p) => p.filter((_, idx) => idx !== i));

  const productMap = useMemo(() => {
    return new Map(products.map((p) => [p.productID, p]));
  }, [products]);

  const productNameMap = useMemo(() => {
    return new Map(products.map((p) => [p.productName.toLowerCase(), p]));
  }, [products]);

  const uomMap = useMemo(() => {
    const map = new Map<number, Map<number, ProductUoM>>();

    products.forEach((p) => {
      map.set(p.productID, new Map(p.productUoMs.map((u) => [u.uomID, u])));
    });

    return map;
  }, [products]);

  /* ================= UI ================= */

  return (
    //#region UI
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
                          disabled={isView}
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
                        disabled={isView}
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
                    options={productOptions}
                    getOptionLabel={(o: Product) => o.productName}
                    value={productMap.get(item.productID) || null}
                    filterOptions={(options, state) =>
                      options
                        .filter((o) =>
                          o.productName
                            .toLowerCase()
                            .includes(state.inputValue.toLowerCase()),
                        )
                        .slice(0, 50)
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
                                pricePerUom: "0",
                              }
                            : x,
                        ),
                      );
                      // productAPI.getById(v.productID).then((data) => {
                      //   setProducts((p) =>
                      //     p.map((x) =>
                      //       x.productID === v.productID
                      //         ? { ...x, productUoMs: data.productUoMs }
                      //         : x,
                      //     ),
                      //   );
                      //   setItems((p) =>
                      //     p.map((x) =>
                      //       x.productID === v.productID
                      //         ? {
                      //             ...x,
                      //             pricePerUom:
                      //               data.productUoMs
                      //                 .find((u) => u.uomID === v.baseUomID)
                      //                 ?.purchase_price?.toString() || "0",
                      //           }
                      //         : x,
                      //     ),
                      //   );
                      // });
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
                        productMap.get(item.productID)?.productUoMs || []
                      }
                      getOptionLabel={(o) => o.uomName}
                      value={
                        uomMap.get(item.productID)?.get(item.uomID) || null
                      }
                      onChange={(_, v) =>
                        setItems((prev) =>
                          prev.map((x, idx) =>
                            idx === i
                              ? {
                                  ...x,
                                  uomID: v?.uomID || 0,
                                  pricePerUom:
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
                      value={item.pricePerUom}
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
                                  pricePerUom: value,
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

        {!isView ? (
          <Button variant="contained" size="large" onClick={handleSubmit}>
            Save Purchase Order
          </Button>
        ) : (
          <>
            {hasUpdatePermission && (
              <Button
                fullWidth={isMobile}
                variant="contained"
                size="large"
                color="error"
                disabled={purchaseOrder?.status !== "Approve"}
                onClick={() => {
                  setVoidForm({
                    ...voidForm,
                    reasonID: 0,
                    description: "",
                  });
                  setVoidConfirmation(true);
                }}
              >
                Void Transaction
              </Button>
            )}
            {hasAddPermission && (
              <Button
                fullWidth={isMobile}
                variant="contained"
                size="large"
                onClick={() => navigate("/purchase-order/create")}
              >
                Create New Purchase Order
              </Button>
            )}
          </>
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
          <Button
            onClick={() => {
              setOpenSuccess(false);
              navigate(`/purchase-orders/${id}`);
            }}
          >
            Stay
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate("/purchase-orders")}
          >
            Go to List
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={voidConfirmation}
        onClose={() => setVoidConfirmation(false)}
      >
        <DialogTitle>Void Transaction</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={2}>
            <Autocomplete
              options={reasons}
              getOptionLabel={(o: Reason) => o.reasonName}
              value={
                reasons.find((r) => r.reasonID === voidForm?.reasonID) || null
              }
              onChange={(_, v) => {
                if (!v) return;
                setVoidForm({
                  ...voidForm,
                  reasonID: v.reasonID!,
                });
              }}
              renderInput={(p) => <TextField {...p} label="Reason" />}
            />
            <TextField
              label="Description"
              value={voidForm.description}
              onChange={(e) =>
                setVoidForm({
                  ...voidForm,
                  description: e.target.value,
                })
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            color="error"
            disabled={!voidForm.reasonID}
            onClick={handleVoid}
          >
            Void
          </Button>
          <Button onClick={() => setVoidConfirmation(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
  //#endregion
}
