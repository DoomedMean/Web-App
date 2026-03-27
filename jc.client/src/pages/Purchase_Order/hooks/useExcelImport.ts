import ExcelJS from "exceljs";
import { showNotification } from "../../../utils/notifications";
import { excelAPI } from "../../../services/shared.api";
import { downloadFile } from "../../../utils/Excel";
import type { Product } from "../../../types/master";
import type { PurchaseOrderItemForm } from "./useItemsManagement";

interface UseExcelImportProps {
  productNameMap: Map<string, Product>;
  setItems: React.Dispatch<React.SetStateAction<PurchaseOrderItemForm[]>>;
}

export function useExcelImport({ productNameMap, setItems }: UseExcelImportProps) {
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
      String(headerRow.getCell(1).value ?? "").trim().toLowerCase(),
      String(headerRow.getCell(2).value ?? "").trim().toLowerCase(),
      String(headerRow.getCell(3).value ?? "").trim().toLowerCase(),
      String(headerRow.getCell(4).value ?? "").trim().toLowerCase(),
      String(headerRow.getCell(5).value ?? "").trim().toLowerCase(),
    ];

    const requiredHeaders = [
      "product name",
      "uom name",
      "qty",
      "purchase price",
      "selling price",
    ];

    for (const header of requiredHeaders) {
      if (!headers.includes(header)) {
        showNotification({
          title: "Import Error",
          message: "Please ensure the Excel file is using the provided template.",
          type: "error",
          allowDismiss: false,
        });
        return;
      }
    }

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
          (u) => u.uomName.toLowerCase() === uomName.trim().toLowerCase()
        )?.uomID || 0;

      result.push({
        productID: product.productID,
        uomID: uomID,
        qtyOrdered: qty,
        pricePerUom:
          purchasePrice ||
          (product.productUoMs
            .find((u) => u.uomID === uomID)
            ?.purchase_price?.toString() ||
            "0"),
      });
    });

    setItems((prev) => {
      const merged = [...prev];

      result.forEach((newItem) => {
        const index = merged.findIndex(
          (i) => i.productID === newItem.productID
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

  return {
    importItemsFromExcel,
    downloadTemplate,
  };
}
