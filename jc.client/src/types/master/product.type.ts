export interface Product {
  productID: number;
  productCode: string;
  productName: string;
  BaseUomID: number;
  BaseUomName: string;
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
  ConversionFactor: number;
  purchase_price: number;
  selling_price: number;
}