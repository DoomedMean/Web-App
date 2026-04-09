export interface RolePermission {
  roleID: number;
  module: string;
  view: boolean;
  add: boolean;
  update: boolean;
}

export interface Role {
  roleID: number;
  roleName: string;
  description?: string;
  isActive: boolean;
  permissions?: RolePermission[];
}

export interface CreateRoleDto {
  roleName: string;
  description?: string;
  isActive: boolean;
  permissions?: {
    module: string;
    view: boolean;
    add: boolean;
    update: boolean;
  }[];
}

export interface UpdateRoleDto {
  roleID: number;
  roleName?: string;
  description?: string;
  isActive?: boolean;
  permissions?: {
    module: string;
    view: boolean;
    add: boolean;
    update: boolean;
  }[];
}

export const MODULE_LIST = [
  "MasterData",
  "PurchaseOrder",
  "PurchaseReceipt",
  "PurchaseReturn",
  "SalesOrder",
  "SalesDelivery",
  "SalesReturn",
  "StockAdjustment",
  "StockMovement",
  "StockInformation",
  "StockOpname",
  "StockPlacement",
  "Ecommerce",
  "UserManagement",
] as const;

export type ModuleName = typeof MODULE_LIST[number];
