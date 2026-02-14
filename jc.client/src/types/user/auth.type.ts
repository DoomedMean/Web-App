export interface LoginRequest {
  userName: string;
  password: string;
  forceLogin?: boolean;
}

export interface LoginResponse {
  userID: number;
  userName: string;
  roleID: number;
  roleName: string;
  isActive: boolean;
  token: string;
  refreshToken?: string;
  requiresConfirmation?: boolean;
  warningMessage?: string;
  lastActiveSessionAt?: string;
  lastActiveSessionIp?: string;
}

export interface LocalStorageUser {
    userID?: string | number;
    username?: string;
    email?: string;
    [key: string]: unknown;
}