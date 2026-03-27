import {
  Paper,
  Stack,
  Typography,
  Box,
  Button,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Add, Download, UploadFile } from "@mui/icons-material";
import PurchaseOrderItem from "./PurchaseOrderItem";
import type { Product, ProductUoM } from "../../../types/master";
import type { PurchaseOrder } from "../../../types/purchase";
import type { PurchaseOrderItemForm } from "../hooks/useItemsManagement";

interface Props {
  mode: "create" | "edit" | "view";
  purchaseOrder?: PurchaseOrder;
  items: PurchaseOrderItemForm[];
  productOptions: Product[];
  productMap: Map<number, Product>;
  uomMap: Map<number, Map<number, ProductUoM>>;
  totalAmount: number;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updates: Partial<PurchaseOrderItemForm>) => void;
  onDownloadTemplate: () => void;
  onImportExcel: (file: File) => Promise<void>;
}

export default function PurchaseOrderItemsList({
  mode,
  purchaseOrder,
  items,
  productOptions,
  productMap,
  uomMap,
  totalAmount,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  onDownloadTemplate,
  onImportExcel,
}: Props) {
  const isView = mode === "view";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Box display="flex" justifyContent="space-between">
          <Typography variant="h6">Items</Typography>

          {!isView && (
            <Stack direction="row" spacing={1}>
              {isMobile ? (
                <>
                  <Tooltip title="Download Template">
                    <IconButton color="primary" onClick={onDownloadTemplate}>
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
                          await onImportExcel(file);
                          e.target.value = "";
                        }}
                      />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Add Item">
                    <IconButton color="primary" onClick={onAddItem}>
                      <Add />
                    </IconButton>
                  </Tooltip>
                </>
              ) : (
                <>
                  <Button onClick={onDownloadTemplate}>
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
                        await onImportExcel(file);
                        e.target.value = "";
                      }}
                    />
                  </Button>
                  <Button startIcon={<Add />} onClick={onAddItem}>
                    Add Item
                  </Button>
                </>
              )}
            </Stack>
          )}
        </Box>

        {items.map((item, index) => (
          <PurchaseOrderItem
            key={index}
            index={index}
            item={item}
            mode={mode}
            purchaseOrder={purchaseOrder}
            productOptions={productOptions}
            productMap={productMap}
            uomMap={uomMap}
            onUpdate={onUpdateItem}
            onRemove={onRemoveItem}
          />
        ))}

        <Typography variant="h6">
          Total: Rp {totalAmount.toLocaleString("en-ID")}
        </Typography>
      </Stack>
    </Paper>
  );
}
