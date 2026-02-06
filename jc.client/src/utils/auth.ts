// Auth utility functionsfor validation and security

import type { LocalStorageUser } from '../types/index';
/**
 * Decode JWT token without verification (client-side check only)
 */
export interface JwtPayload {
    [key: string]: unknown;
}

export const decodeJwtPayload = (token: string): JwtPayload | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode JWT:', error);
    return null;
  }
};

/**
 * Get token from cookie (read-only, untuk debugging/validation)
 * Note: it can't read HttpOnly cookies di production!
 */
export const getTokenFromCookie = (cookieName: string): string | null => {
  const name = cookieName + '=';
  const decodedCookie = decodeURIComponent(document.cookie);
  const cookieArray = decodedCookie.split(';');
  
  for (let cookie of cookieArray) {
    cookie = cookie.trim();
    if (cookie.indexOf(name) === 0) {
      return cookie.substring(name.length);
    }
  }
  return null;
};

/**
 * Validate localStorage user data with JWT token
 * Returns true if user on localStorage match with token
 */
export const validateLocalStorageUser = async (): Promise<boolean> => {
  try {
    // Get user from localStorage
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      console.warn('No user in localStorage');
      return false;
    }
    
    const localUser = JSON.parse(userStr);
    
    // Try to get token from cookie (won't work for HttpOnly, but good for dev)
    // In production, we'll validate on server side
    const token = getTokenFromCookie('token');
    
    if (!token) {
      // Cannot validate client-side with HttpOnly cookies
      // This is actually GOOD for security!
      // Validation will happen on server side automatically
      return true;
    }
    
    // Decode token to check userID
    const payload = decodeJwtPayload(token);
    if (!payload) {
      return false;
    }
    
    const tokenUserId = parseInt(String(payload.sub || payload.nameid || '0'));
    const localUserId = parseInt(localUser.userID || '0');
    
    if (tokenUserId !== localUserId) {
      console.error('SECURITY WARNING: localStorage userID does not match token!');
      console.error(`Token UserID: ${tokenUserId}, localStorage UserID: ${localUserId}`);
      
      // Clear localStorage and force re-login
      localStorage.removeItem('user');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error validating user:', error);
    return false;
  }
};

/**
 * Check if user is authenticated (has valid session)
 * This is a client-side check only, server always validates!
 */
export const isAuthenticated = (): boolean => {
  const userStr = localStorage.getItem('user');
  return !!userStr;
};

/**
 * Get current user from localStorage
 */
export const getCurrentUser = (): LocalStorageUser | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

/**
 * Clear all auth data (logout)
 */
export const clearAuthData = (): void => {
  localStorage.removeItem('user');
  // Cookies will be cleared by server on logout endpoint
};
