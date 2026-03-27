import {
  Paper,
  Stack,
  Autocomplete,
  TextField,
  Button,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import type { Product, ProductUoM } from "../../../types/master";
import type { PurchaseOrder } from "../../../types/purchase";
import type { PurchaseOrderItemForm } from "../hooks/useItemsManagement";

interface Props {
  index: number;
  item: PurchaseOrderItemForm;
  mode: "create" | "edit" | "view";
  purchaseOrder?: PurchaseOrder;
  productOptions: Product[];
  productMap: Map<number, Product>;
  uomMap: Map<number, Map<number, ProductUoM>>;
  onUpdate: (index: number, updates: Partial<PurchaseOrderItemForm>) => void;
  onRemove: (index: number) => void;
}

export default function PurchaseOrderItem({
  index,
  item,
  mode,
  purchaseOrder,
  productOptions,
  productMap,
  uomMap,
  onUpdate,
  onRemove,
}: Props) {
  const isView = mode === "view";

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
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
                  .includes(state.inputValue.toLowerCase())
              )
              .slice(0, 50)
          }
          onChange={(_, v) => {
            if (!v) return;
            onUpdate(index, {
              productID: v?.productID || 0,
              uomID: v?.baseUomID || 0,
              pricePerUom: "0",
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
                (d) => d.productID === item.productID
              )?.uomOrderName || ""
            }
            disabled
          />
        ) : (
          <Autocomplete
            options={productMap.get(item.productID)?.productUoMs || []}
            getOptionLabel={(o) => o.uomName}
            value={uomMap.get(item.productID)?.get(item.uomID) || null}
            onChange={(_, v) =>
              onUpdate(index, {
                uomID: v?.uomID || 0,
                pricePerUom: v?.purchase_price?.toString() || "0",
              })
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
              onUpdate(index, { qtyOrdered: value });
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
              onUpdate(index, { pricePerUom: value });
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
                (d) => d.productID === item.productID
              )?.qtyReceipt || 0
            }
            disabled
          />
        ) : null}

        {!isView && (
          <Button
            color="error"
            startIcon={<Delete />}
            onClick={() => onRemove(index)}
          >
            Remove
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
