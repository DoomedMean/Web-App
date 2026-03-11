import React, { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { rolePermissionAPI } from "../services/master/api";
import type { RolePermission } from "../types/user/role.type";

interface PermissionContextType {
  permissions: Record<string, RolePermission>;
  loading: boolean;
  error: string | null;
  hasPermission: (
    module: string,
    permission: "view" | "add" | "update",
  ) => boolean;
  canView: (module: string) => boolean;
  canAdd: (module: string) => boolean;
  canUpdate: (module: string) => boolean;
  refreshPermissions: () => Promise<void>;
}

export type { PermissionContextType };

export const PermissionContext = createContext<
  PermissionContextType | undefined
>(undefined);

interface PermissionProviderProps {
  children: ReactNode;
}

export const PermissionProvider: React.FC<PermissionProviderProps> = ({
  children,
}) => {
  const [permissions, setPermissions] = useState<
    Record<string, RolePermission>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      setError(null);
      const userPermissions = await rolePermissionAPI.getMyPermissions();
      setPermissions(userPermissions);
    } catch (err) {
      console.error("Failed to load permissions:", err);
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to load permissions");
      setPermissions({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only load if user is authenticated
    const user = localStorage.getItem("user");
    if (user) {
      loadPermissions();
    } else {
      // Clear permissions if no user
      setPermissions({});
      setLoading(false);
    }
  }, []);

  // Watch for user changes (login/logout)
  useEffect(() => {
    // Listen for storage changes (logout from another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "user") {
        if (e.newValue) {
          // User logged in, reload permissions
          loadPermissions();
        } else {
          // User logged out, clear permissions
          setPermissions({});
        }
      }
    };

    // Listen for login events (same tab)
    const handleUserLogin = () => {
      loadPermissions();
    };

    // Listen for logout events (same tab)
    const handleUserLogout = () => {
      setPermissions({});
      setError(null);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userLogin", handleUserLogin);
    window.addEventListener("userLogout", handleUserLogout);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userLogin", handleUserLogin);
      window.removeEventListener("userLogout", handleUserLogout);
    };
  }, []);

  const hasPermission = (
    module: string,
    permission: "view" | "add" | "update",
  ): boolean => {
    const modulePermission = permissions[module];
    if (!modulePermission) return false;
    return modulePermission[permission];
  };

  const canView = (module: string): boolean => {
    return hasPermission(module, "view");
  };

  const canAdd = (module: string): boolean => {
    return hasPermission(module, "add");
  };

  const canUpdate = (module: string): boolean => {
    return hasPermission(module, "update");
  };

  const refreshPermissions = async () => {
    await loadPermissions();
  };

  return (
    <PermissionContext.Provider
      value={{
        permissions,
        loading,
        error,
        hasPermission,
        canView,
        canAdd,
        canUpdate,
        refreshPermissions,
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
};
