export interface Product {
  productID: number;
  productCode: string;
  productName: string;
  baseUomID: number;
  baseUomName: string;
  categoryID: number;
  categoryName: string;
  description?: string;
  isActive: boolean;
  productUoMs: ProductUoM[];
  productImages?: ProductImage[];
}

export type ProductUoM = {
  productID: number;
  productCode: string;
  productName: string;
  uomID: number;
  uomCode: string;
  uomName: string;
  conversionFactor: number;
  purchase_price: number;
  selling_price: number;
}

export type ProductImage = {
  imageID: number;
  imageUrl: string;
  isPrimary: boolean;
}

export interface CreateProductUOMDto {
  uomID: number;
  conversionFactor: number;
  purchase_price: number;
  selling_price: number;
}

export interface CreateProductDto {
  productCode: string;
  productName: string;
  categoryID: number;
  baseUomID: number;
  description?: string;
  isActive: boolean;
  productUoMs: CreateProductUOMDto[];
}