import type { Role } from "../master/index";

export interface User {
  userID: number;
  userName: string;
  password?: string;
  roleID: number;
  roleName?: string;
  isActive: boolean;
  role?: Role;
}