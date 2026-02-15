export interface Product {
  productID: number;
  productCode: string;
  productName: string;
  baseUomID: number;
  baseUomName: string;
  categoryID: number;
  categoryName: string;
  uomConversions?: { uom: string; factor: number }[];
  description?: string;
  isActive: boolean;
  productUOMs?: ProductUOM[];
}

export type ProductUOM = {
  productID: number;
  productName: string;
  uomID: number;
  uomName: string;
  conversionFactor: number;
  purchase_price: number;
  selling_price: number;
}