import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Button, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";

import { purchaseOrderAPI } from "../../services/purchase/api";
import { usePermissions } from "../../hooks/usePermissions";
import { showNotification } from "../../utils/notifications";

import type { PurchaseOrder } from "../../types/purchase";

// Import custom hooks
import { usePurchaseOrderData } from "./hooks/usePurchaseOrderData";
import { usePurchaseOrderForm } from "./hooks/usePurchaseOrderForm";
import { useItemsManagement } from "./hooks/useItemsManagement";
import { useExcelImport } from "./hooks/useExcelImport";

// Import components
import PurchaseOrderHeader from "./components/PurchaseOrderHeader";
import PurchaseOrderItemsList from "./components/PurchaseOrderItemsList";
import SuccessDialog from "./components/SuccessDialog";
import VoidDialog from "./components/VoidDialog";


interface Props {
  mode: "create" | "edit" | "view";
  purchaseOrder?: PurchaseOrder;
}

export default function PurchaseOrderForm({ mode, purchaseOrder }: Props) {
  //#region HOOKS & STATE
  const navigate = useNavigate();
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Permission checks
  const { canAdd, canUpdate } = usePermissions();
  const hasAddPermission = canAdd("PurchaseOrder");
  const hasUpdatePermission = canUpdate("PurchaseOrder");

  // Data fetching hook
  const { suppliers, products, types, reasons } = usePurchaseOrderData();

  // Form state hook
  const { form, updateForm } = usePurchaseOrderForm();

  // Items management hook
  const {
    items,
    addItem,
    removeItem,
    updateItem,
    productMap,
    productNameMap,
    uomMap,
    productOptions,
    totalAmount,
    setItems,
  } = useItemsManagement({ mode, purchaseOrder, products });

  // Excel import hook
  const { importItemsFromExcel, downloadTemplate } = useExcelImport({
    productNameMap,
    setItems,
  });

  // Dialog states
  const [openSuccess, setOpenSuccess] = useState(false);
  const [id, setId] = useState<number | null>(null);
  const [voidConfirmation, setVoidConfirmation] = useState(false);
  const [voidForm, setVoidForm] = useState({
    reasonID: 0,
    description: "",
  });
  //#endregion

  //#region BUSINESS LOGIC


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

    for (const item of items) {
      if (item.productID <= 0 || item.uomID <= 0) {
        const productName =
          productMap.get(item.productID)?.productName || "N/A";
        return showNotification({
          title: "Validation",
          message: `Product, UoM, Qty and Price are required for all items.\n (${productName})`,
          type: "error",
          allowDismiss: false,
        });
      }
    }

    const cleanedDetails = items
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
  //#endregion

  //#region UI RENDER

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
        <PurchaseOrderHeader
          mode={mode}
          purchaseOrder={purchaseOrder}
          suppliers={suppliers}
          types={types}
          form={form}
          onFormChange={updateForm}
        />

        {/* ITEMS */}
        <PurchaseOrderItemsList
          mode={mode}
          purchaseOrder={purchaseOrder}
          items={items}
          productOptions={productOptions}
          productMap={productMap}
          uomMap={uomMap}
          totalAmount={totalAmount}
          onAddItem={addItem}
          onRemoveItem={removeItem}
          onUpdateItem={updateItem}
          onDownloadTemplate={downloadTemplate}
          onImportExcel={importItemsFromExcel}
        />

        {/* ACTIONS */}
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
                  setVoidForm({ reasonID: 0, description: "" });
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

      {/* DIALOGS */}
      <SuccessDialog
        open={openSuccess}
        onClose={() => setOpenSuccess(false)}
        purchaseOrderId={id}
      />

      <VoidDialog
        open={voidConfirmation}
        onClose={() => setVoidConfirmation(false)}
        reasons={reasons}
        voidForm={voidForm}
        onVoidFormChange={(updates) => setVoidForm({ ...voidForm, ...updates })}
        onVoid={handleVoid}
      />
    </Container>
  );
  //#endregion
}
