import { AxiosError } from 'axios';

export interface ApiError {
  message: string;
  statusCode?: number;
  errorCode: string;
  errorTime: string;
  timestamp: string;
  details?: string;
  isDev: boolean;
}

// Track recently logged errors to prevent duplicates
const recentlyLoggedErrors = new Set<string>();
const ERROR_DEDUP_WINDOW_MS = 1000; // 1 second window

/**
 * Generate error signature for deduplication
 */
const getErrorSignature = (error: unknown): string => {
  const axiosError = error as AxiosError;
  const statusCode = axiosError.response?.status ?? 'network';
  const url = axiosError.config?.url ?? 'unknown';
  const method = axiosError.config?.method?.toUpperCase() ?? 'GET';
  
  return `${statusCode}-${method}-${url}`;
};

/**
 * Log error to backend server (async, silent failure)
 * This runs in background and doesn't block user experience
 * Includes deduplication to prevent logging same error multiple times
 */
const logErrorToServer = async (apiError: ApiError, error: unknown): Promise<void> => {
  try {
    // Optional: Skip logging in development (set to false to enable dev logging)
    const SKIP_DEV_LOGGING = false; // Change to true to disable error logging in dev
    
    if (import.meta.env.DEV && SKIP_DEV_LOGGING) {
      console.log('Dev error logging disabled - error not sent to server');
      return;
    }

    // Deduplication: Check if this error was recently logged
    const errorSignature = getErrorSignature(error);
    
    if (recentlyLoggedErrors.has(errorSignature)) {
      if (import.meta.env.DEV) {
        console.warn('Duplicate error detected, skipping backend log:', errorSignature);
      }
      return;
    }

    // Mark this error as logged
    recentlyLoggedErrors.add(errorSignature);
    
    // Clean up after deduplication window
    setTimeout(() => {
      recentlyLoggedErrors.delete(errorSignature);
    }, ERROR_DEDUP_WINDOW_MS);

    const axiosError = error as AxiosError;
    const url = axiosError.config?.url;
    const method = axiosError.config?.method?.toUpperCase();

    // Prepare error log payload
    const errorLog = {
      errorCode: apiError.errorCode,
      errorTime: apiError.errorTime,
      statusCode: apiError.statusCode,
      endpoint: url,
      method: method,
      errorMessage: apiError.message,
      errorDetails: apiError.details,
      userAgent: navigator.userAgent
    };

    // Send to backend (don't await - fire and forget)
    // Use native fetch to avoid circular dependency with api.ts
    fetch('/api/ErrorLog', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for auth
      body: JSON.stringify(errorLog)
    }).catch(() => {
      // Silent failure - only log in dev
      if (import.meta.env.DEV) {
        console.warn('Failed to log error to server');
      }
    });
  } catch {
    // Silent failure - don't disrupt user experience
    if (import.meta.env.DEV) {
      console.warn('Error logging failed');
    }
  }
};

/**
 * Generate readable error reference for tracking
 * Returns separate error code and time for better querying
 */
export const generateErrorCode = (statusCode?: number, method?: string, url?: string): { code: string; time: string } => {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false }); // HH:MM:SS
  const isDev = import.meta.env.DEV;
  
  let code: string;
  
  // Development: Include full details for debugging
  if (isDev && statusCode && method && url) {
    // Remove query params and sanitize URL
    const cleanUrl = url.split('?')[0];
    code = `DEV-${statusCode}-${method}-${cleanUrl.substring(0, 20)}`;
  } else {
    // Production: Generic reference code (secure)
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    code = `REF-${random}`;
  }
  
  return { code, time: timeStr };
};

/**
 * Format error for user display and logging
 */
export const formatApiError = (error: unknown): ApiError => {
const isDev = import.meta.env.DEV;
const timestamp = new Date().toISOString();

// Axios error with response
if (error instanceof Error && 'response' in error) {
  const axiosError = error as AxiosError;
  const statusCode = axiosError.response?.status;
  const url = axiosError.config?.url;
  const method = axiosError.config?.method?.toUpperCase();
    
  // Generate error code with context
  const { code: errorCode, time: errorTime } = generateErrorCode(statusCode, method, url);

    let message = 'An error occurred';
    let details = '';

    switch (statusCode) {
      case 400:
        message = 'Invalid request';
        details = isDev ? `Bad request to ${url}` : '';
        break;
      case 401:
        message = 'Unauthorized access';
        details = isDev ? 'Authentication required or session expired' : '';
        break;
      case 403:
        message = 'Access forbidden';
        details = isDev ? 'You do not have permission to access this resource' : '';
        break;
      case 404:
        message = 'Resource not found';
        details = isDev ? `API endpoint not found: ${method} ${url}. Please check if backend server is running.` : 'The requested resource is not available. Please contact support.';
        break;
      case 500:
        message = 'Server error';
        details = isDev ? `Internal server error at ${url}` : 'Something went wrong on our end. Please try again later.';
        break;
      case 503:
        message = 'Service unavailable';
        details = isDev ? 'Backend server is not responding' : 'Service is temporarily unavailable. Please try again later.';
        break;
      default:
        message = `Request failed with status ${statusCode}`;
        details = isDev ? `${method} ${url} returned ${statusCode}` : 'An unexpected error occurred';
    }

    // Log to console for debugging (dev only for security)
    if (isDev) {
      console.error('API Error Details:', {
        errorCode,
        errorTime,
        timestamp,
        statusCode,
        url,
        method,
        message,
        details,
        responseData: axiosError.response?.data
      });
    }

    const apiErrorResult = {
      message,
      statusCode,
      errorCode,
      errorTime,
      timestamp,
      details: details || message,
      isDev
    };

    // Log to backend (async, silent failure)
    logErrorToServer(apiErrorResult, error);

    return apiErrorResult;
  }

  // Network error (no response)
  if (error instanceof Error && 'request' in error) {
    const axiosError = error as AxiosError;
    const url = axiosError.config?.url;
    const method = axiosError.config?.method?.toUpperCase();
    
    // Generate error code
    const { code: errorCode, time: errorTime } = generateErrorCode(undefined, method, url);
    
    const message = 'Network error';
    const details = isDev 
      ? `Cannot connect to server at ${url}. Please check if backend is running on the correct port.`
      : 'Cannot connect to server. Please check your internet connection.';

    if (isDev) {
      console.error('Network Error Details:', {
        errorCode,
        errorTime,
        timestamp,
        url,
        message: 'No response received from server',
        details
      });
    }

    const networkErrorResult = {
      message,
      errorCode,
      errorTime,
      timestamp,
      details,
      isDev
    };

    // Log to backend (async, silent failure)
    logErrorToServer(networkErrorResult, error);

    return networkErrorResult;
  }

  // Generic error
  const { code: errorCode, time: errorTime } = generateErrorCode();
  const message = error instanceof Error ? error.message : 'Unknown error occurred';
  const details = isDev ? String(error) : 'An unexpected error occurred';

  if (isDev) {
    console.error('Unknown Error Details:', {
      errorCode,
      errorTime,
      timestamp,
      message,
      error
    });
  }

  const genericErrorResult = {
    message,
    errorCode,
    errorTime,
    timestamp,
    details,
    isDev
  };

  // Log to backend (async, silent failure)
  logErrorToServer(genericErrorResult, error);

  return genericErrorResult;
};

/**
 * Get user-friendly error message
 * Production: Hides technical details for security
 * Development: Shows full details for debugging
 */
export const getUserErrorMessage = (apiError: ApiError): string => {
  if (apiError.isDev) {
    // Development: Show all details
    return `${apiError.message}\n\n${apiError.details}\n\nError Code: ${apiError.errorCode}\nError Time: ${apiError.errorTime}\nTimestamp: ${apiError.timestamp}`;
  }
  
  // Production: Generic message only (secure)
  // DO NOT expose: endpoints, URLs, technical details
  return `${apiError.message}\n\nError Code: ${apiError.errorCode}\nError Time: ${apiError.errorTime}\n\nIf this problem persists, please contact support with the error code above.`;
};
