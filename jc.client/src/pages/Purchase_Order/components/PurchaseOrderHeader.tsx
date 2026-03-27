import { Paper, Stack, TextField, Autocomplete } from "@mui/material";
import type { Supplier, PurchaseOrderType } from "../../../types/master";
import type { PurchaseOrder } from "../../../types/purchase";

interface Props {
  mode: "create" | "edit" | "view";
  purchaseOrder?: PurchaseOrder;
  suppliers: Supplier[];
  types: PurchaseOrderType[];
  form: {
    supplierID: number;
    purchaseOrderTypeID: number;
    orderDate: string;
    status: string;
  };
  onFormChange: (updates: Partial<{
    supplierID: number;
    purchaseOrderTypeID: number;
    orderDate: string;
    status: string;
  }>) => void;
}

export default function PurchaseOrderHeader({
  mode,
  purchaseOrder,
  suppliers,
  types,
  form,
  onFormChange,
}: Props) {
  const isView = mode === "view";

  return (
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
                suppliers.find((s) => s.supplierID === form.supplierID) || null
              }
              onChange={(_, v) =>
                onFormChange({ supplierID: v?.supplierID || 0 })
              }
              renderInput={(p) => <TextField {...p} label="Supplier" />}
              disabled={isView}
            />
            <Autocomplete
              options={types}
              getOptionLabel={(o) => o.purchaseOrderTypeName}
              value={
                types.find(
                  (t) => t.purchaseOrderTypeID === form.purchaseOrderTypeID
                ) || null
              }
              onChange={(_, v) =>
                onFormChange({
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
          onChange={(e) => onFormChange({ orderDate: e.target.value })}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
          disabled={isView}
        />
      </Stack>
    </Paper>
  );
}
