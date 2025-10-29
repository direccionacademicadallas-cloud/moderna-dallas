/**
 * Centralized error handling utilities
 * Provides consistent error handling and user-friendly error messages
 */

import { AxiosError } from 'axios';

export interface ApiError {
  message: string;
  details?: string[];
  code?: string;
  status?: number;
}

export interface NetworkError {
  type: 'network';
  message: string;
  isOffline: boolean;
}

export interface ValidationError {
  type: 'validation';
  message: string;
  details: string[];
}

export interface AuthError {
  type: 'auth';
  message: string;
  shouldRedirect: boolean;
}

export interface PermissionError {
  type: 'permission';
  message: string;
  requiredLevel?: number;
  currentLevel?: number;
}

export type AppError =
  | NetworkError
  | ValidationError
  | AuthError
  | PermissionError;

/**
 * Parse API error response and return user-friendly error
 */
export function parseApiError(error: any): ApiError {
  // Handle Axios errors
  if (error.response) {
    const { status, data } = error.response;

    // Server responded with error status
    switch (status) {
      case 400:
        return {
          message: data.message || 'Datos inválidos',
          details: data.details || [],
          code: data.error,
          status,
        };
      case 401:
        return {
          message: 'Sesión expirada. Por favor, inicie sesión nuevamente.',
          code: 'UNAUTHORIZED',
          status,
        };
      case 403:
        return {
          message: 'No tiene permisos para realizar esta acción',
          code: 'FORBIDDEN',
          status,
        };
      case 404:
        return {
          message: 'El recurso solicitado no fue encontrado',
          code: 'NOT_FOUND',
          status,
        };
      case 409:
        return {
          message: data.message || 'Conflicto con el estado actual del recurso',
          details: data.details || [],
          code: 'CONFLICT',
          status,
        };
      case 422:
        return {
          message: 'Error de validación',
          details: data.details || [data.message || 'Datos inválidos'],
          code: 'VALIDATION_ERROR',
          status,
        };
      case 500:
        return {
          message: 'Error interno del servidor. Por favor, intente más tarde.',
          code: 'INTERNAL_ERROR',
          status,
        };
      default:
        return {
          message: data.message || `Error del servidor (${status})`,
          code: 'SERVER_ERROR',
          status,
        };
    }
  }

  // Handle network errors
  if (error.request) {
    return {
      message: 'Error de conexión. Verifique su conexión a internet.',
      code: 'NETWORK_ERROR',
    };
  }

  // Handle other errors
  return {
    message: error.message || 'Error inesperado',
    code: 'UNKNOWN_ERROR',
  };
}

/**
 * Determine error type and create appropriate error object
 */
export function categorizeError(error: any): AppError {
  const apiError = parseApiError(error);

  // Network errors
  if (apiError.code === 'NETWORK_ERROR' || !navigator.onLine) {
    return {
      type: 'network',
      message: navigator.onLine
        ? 'Error de conexión con el servidor'
        : 'Sin conexión a internet',
      isOffline: !navigator.onLine,
    };
  }

  // Authentication errors
  if (apiError.status === 401) {
    return {
      type: 'auth',
      message: apiError.message,
      shouldRedirect: true,
    };
  }

  // Permission errors
  if (apiError.status === 403) {
    return {
      type: 'permission',
      message: apiError.message,
    };
  }

  // Validation errors
  if (apiError.status === 400 || apiError.status === 422) {
    return {
      type: 'validation',
      message: apiError.message,
      details: apiError.details || [],
    };
  }

  // Default to network error for other cases
  return {
    type: 'network',
    message: apiError.message,
    isOffline: false,
  };
}

/**
 * Get user-friendly error message based on error type
 */
export function getErrorMessage(error: AppError): string {
  switch (error.type) {
    case 'network':
      return error.isOffline
        ? 'Sin conexión a internet. Verifique su conexión y vuelva a intentar.'
        : 'Error de conexión. Por favor, intente nuevamente.';

    case 'auth':
      return 'Su sesión ha expirado. Será redirigido al inicio de sesión.';

    case 'permission':
      return 'No tiene permisos suficientes para realizar esta acción.';

    case 'validation':
      return error.details.length > 0
        ? error.details.join('. ')
        : error.message;

    default:
      return error.message;
  }
}

/**
 * Handle errors with appropriate user feedback
 */
export function handleError(
  error: any,
  options: {
    showNotification?: (message: string, type: 'error' | 'warning') => void;
    onAuthError?: () => void;
    onPermissionError?: () => void;
    context?: string;
  } = {}
): AppError {
  const appError = categorizeError(error);
  const { showNotification, onAuthError, onPermissionError, context } = options;

  // Log error for debugging
  console.error(`Error in ${context || 'application'}:`, error);

  // Handle specific error types
  switch (appError.type) {
    case 'auth':
      if (onAuthError) {
        onAuthError();
      }
      if (showNotification) {
        showNotification(getErrorMessage(appError), 'error');
      }
      break;

    case 'permission':
      if (onPermissionError) {
        onPermissionError();
      }
      if (showNotification) {
        showNotification(getErrorMessage(appError), 'warning');
      }
      break;

    case 'network':
      if (showNotification) {
        showNotification(getErrorMessage(appError), 'error');
      }
      break;

    case 'validation':
      if (showNotification) {
        showNotification(getErrorMessage(appError), 'error');
      }
      break;
  }

  return appError;
}

/**
 * Retry mechanism for failed requests
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: {
    maxRetries?: number;
    delay?: number;
    shouldRetry?: (error: any) => boolean;
  } = {}
): Promise<T> {
  const { maxRetries = 3, delay = 1000, shouldRetry } = options;

  let lastError: any;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      // Don't retry on last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Check if we should retry this error
      if (shouldRetry && !shouldRetry(error)) {
        break;
      }

      // Default retry logic: retry on network errors and 5xx server errors
      const apiError = parseApiError(error);
      const shouldRetryDefault =
        apiError.code === 'NETWORK_ERROR' ||
        (apiError.status && apiError.status >= 500);

      if (!shouldRetryDefault) {
        break;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * (attempt + 1)));
    }
  }

  throw lastError;
}

/**
 * Create error boundary for React components
 */
export class ErrorBoundary extends Error {
  constructor(
    message: string,
    public readonly originalError?: Error,
    public readonly errorInfo?: any
  ) {
    super(message);
    this.name = 'ErrorBoundary';
  }
}

/**
 * Format error for logging
 */
export function formatErrorForLogging(error: any, context?: string): string {
  const timestamp = new Date().toISOString();
  const contextStr = context ? ` [${context}]` : '';

  if (error instanceof Error) {
    return `${timestamp}${contextStr} ${error.name}: ${error.message}\n${error.stack}`;
  }

  if (typeof error === 'object') {
    return `${timestamp}${contextStr} ${JSON.stringify(error, null, 2)}`;
  }

  return `${timestamp}${contextStr} ${String(error)}`;
}

/**
 * Check if error is a specific type
 */
export function isNetworkError(error: any): boolean {
  return categorizeError(error).type === 'network';
}

export function isAuthError(error: any): boolean {
  return categorizeError(error).type === 'auth';
}

export function isPermissionError(error: any): boolean {
  return categorizeError(error).type === 'permission';
}

export function isValidationError(error: any): boolean {
  return categorizeError(error).type === 'validation';
}
