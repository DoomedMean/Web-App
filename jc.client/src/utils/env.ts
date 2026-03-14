/**
 * Environment utility functions
 */

/**
 * Check if the application is running in development mode
 * @returns true if in development mode, false otherwise
 */
export const isDevelopment = (): boolean => {
  return import.meta.env.DEV;
};

/**
 * Check if the application is running in production mode
 * @returns true if in production mode, false otherwise
 */
export const isProduction = (): boolean => {
  return import.meta.env.PROD;
};

/**
 * Get the current environment mode
 * @returns 'development' | 'production' | string
 */
export const getMode = (): string => {
  return import.meta.env.MODE;
};

/**
 * Check if a feature should be shown (e.g., dev-only features)
 * @param showInProduction - Optional: Set to true if feature should also show in production
 * @returns true if feature should be shown
 */
export const showDevFeature = (showInProduction: boolean = false): boolean => {
  return showInProduction || isDevelopment();
};
