/**
 * Enhanced HTTP client with error handling, retry logic, and notifications
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { handleError, withRetry, isNetworkError } from '../utils/errorHandler';

class HttpClient {
  private static instance: HttpClient;
  private axiosInstance: AxiosInstance;
  private notificationHandler?: (
    message: string,
    type: 'error' | 'warning' | 'success'
  ) => void;
  private authErrorHandler?: () => void;

  private constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
      timeout: 30000, // 30 seconds
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  public static getInstance(): HttpClient {
    if (!HttpClient.instance) {
      HttpClient.instance = new HttpClient();
    }
    return HttpClient.instance;
  }

  /**
   * Set notification handler for error messages
   */
  public setNotificationHandler(
    handler: (message: string, type: 'error' | 'warning' | 'success') => void
  ) {
    this.notificationHandler = handler;
  }

  /**
   * Set auth error handler for redirecting to login
   */
  public setAuthErrorHandler(handler: () => void) {
    this.authErrorHandler = handler;
  }

  /**
   * Set authentication token
   */
  public setAuthToken(token: string) {
    this.axiosInstance.defaults.headers.common['Authorization'] =
      `Bearer ${token}`;
  }

  /**
   * Clear authentication token
   */
  public clearAuthToken() {
    delete this.axiosInstance.defaults.headers.common['Authorization'];
  }

  private setupInterceptors() {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      config => {
        // Add request timestamp for debugging
        config.metadata = { startTime: new Date() };
        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        // Log successful requests in development
        if (import.meta.env.DEV) {
          const duration =
            new Date().getTime() -
            response.config.metadata?.startTime?.getTime();
          console.log(
            `✅ ${response.config.method?.toUpperCase()} ${response.config.url} (${duration}ms)`
          );
        }
        return response;
      },
      error => {
        // Handle errors with centralized error handler
        const appError = handleError(error, {
          showNotification: this.notificationHandler,
          onAuthError: this.authErrorHandler,
          context: `HTTP ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
        });

        // Log errors in development
        if (import.meta.env.DEV) {
          console.error(
            `❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
            error
          );
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * GET request with error handling and retry
   */
  public async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> {
    return withRetry(
      async () => {
        const response = await this.axiosInstance.get<T>(url, config);
        return response.data;
      },
      {
        maxRetries: 2,
        shouldRetry: error => isNetworkError(error),
      }
    );
  }

  /**
   * POST request with error handling
   */
  public async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.axiosInstance.post<T>(url, data, config);
    return response.data;
  }

  /**
   * PUT request with error handling
   */
  public async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.axiosInstance.put<T>(url, data, config);
    return response.data;
  }

  /**
   * PATCH request with error handling
   */
  public async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.axiosInstance.patch<T>(url, data, config);
    return response.data;
  }

  /**
   * DELETE request with error handling
   */
  public async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.axiosInstance.delete<T>(url, config);
    return response.data;
  }

  /**
   * Upload file with progress tracking
   */
  public async upload<T = any>(
    url: string,
    file: File,
    options?: {
      onProgress?: (progress: number) => void;
      additionalData?: Record<string, any>;
    }
  ): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    if (options?.additionalData) {
      Object.entries(options.additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    const response = await this.axiosInstance.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: progressEvent => {
        if (options?.onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          options.onProgress(progress);
        }
      },
    });

    return response.data;
  }

  /**
   * Check network connectivity
   */
  public async checkConnectivity(): Promise<boolean> {
    try {
      await this.axiosInstance.get('/health', { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get raw axios instance for advanced usage
   */
  public getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}

// Create and export singleton instance
const httpClient = HttpClient.getInstance();

// Extend axios config interface to include metadata
declare module 'axios' {
  interface AxiosRequestConfig {
    metadata?: {
      startTime?: Date;
    };
  }
}

export default httpClient;
