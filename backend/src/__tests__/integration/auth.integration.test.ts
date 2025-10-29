import request from 'supertest';
import express from 'express';
import { authRoutes } from '../../routes/auth.routes';
import { AuthService } from '../../services/auth.service';

// Mock the AuthService
jest.mock('../../services/auth.service');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth Integration Tests', () => {
  let mockAuthService: jest.Mocked<AuthService>;

  beforeEach(() => {
    mockAuthService = new AuthService() as jest.Mocked<AuthService>;
    jest.clearAllMocks();
  });

  describe('POST /api/auth/google/callback', () => {
    it('should authenticate user and return token', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        accessLevel: 1
      };

      const mockToken = 'mock-jwt-token';

      mockAuthService.createOrUpdateUser = jest.fn().mockResolvedValue(mockUser);
      mockAuthService.generateToken = jest.fn().mockReturnValue(mockToken);

      const response = await request(app)
        .post('/api/auth/google/callback')
        .send({
          googleToken: 'valid-google-token'
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        user: mockUser,
        token: mockToken
      });
    });

    it('should return 400 for missing google token', async () => {
      const response = await request(app)
        .post('/api/auth/google/callback')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/validate', () => {
    it('should validate token and return user info', async () => {
      const mockPayload = {
        userId: 'user-123',
        email: 'test@example.com',
        accessLevel: 1
      };

      mockAuthService.validateToken = jest.fn().mockReturnValue(mockPayload);

      const response = await request(app)
        .post('/api/auth/validate')
        .set('Authorization', 'Bearer valid-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        user: mockPayload
      });
    });

    it('should return 401 for invalid token', async () => {
      mockAuthService.validateToken = jest.fn().mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const response = await request(app)
        .post('/api/auth/validate')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should logout user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/logout');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Logged out successfully'
      });
    });
  });
});