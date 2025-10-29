import { User, LoginResponse } from '../types/auth';
import httpClient from './httpClient';

class AuthService {
  private static instance: AuthService;
  private token: string | null = null;

  private constructor() {
    // Load token from localStorage on initialization
    this.token = localStorage.getItem('auth_token');
    if (this.token) {
      httpClient.setAuthToken(this.token);
    }
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  public setToken(token: string): void {
    this.token = token;
    localStorage.setItem('auth_token', token);
    httpClient.setAuthToken(token);
  }

  public getToken(): string | null {
    return this.token;
  }

  public clearToken(): void {
    this.token = null;
    localStorage.removeItem('auth_token');
    httpClient.clearAuthToken();
  }

  public async verifyToken(token: string): Promise<LoginResponse> {
    return httpClient.post(
      '/auth/verify',
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  public async getCurrentUser(): Promise<User> {
    const response = await httpClient.get('/auth/me');
    return response.user;
  }

  public async logout(): Promise<void> {
    try {
      await httpClient.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if server request fails
      console.warn('Logout request failed:', error);
    } finally {
      this.clearToken();
    }
  }

  public getGoogleAuthUrl(): string {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${baseUrl}/auth/google`;
  }

  public async checkAuthStatus(): Promise<{
    authenticated: boolean;
    user: User | null;
  }> {
    try {
      return await httpClient.get('/auth/status');
    } catch (error) {
      return { authenticated: false, user: null };
    }
  }
}

export default AuthService.getInstance();
