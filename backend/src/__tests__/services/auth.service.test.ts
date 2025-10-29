import { AuthService } from '../../services/auth.service';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('createOrUpdateUser', () => {
    it('should create a new user when user does not exist', async () => {
      const googleProfile = {
        id: 'google-123',
        emails: [{ value: 'test@example.com' }],
        displayName: 'Test User'
      };

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(null);
      mockPrisma.user.create = jest.fn().mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        googleId: 'google-123',
        accessLevel: 1,
        isActive: true
      });

      const result = await authService.createOrUpdateUser(googleProfile);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { googleId: 'google-123' }
      });
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          name: 'Test User',
          googleId: 'google-123',
          accessLevel: 1
        }
      });
      expect(result.email).toBe('test@example.com');
    });

    it('should update existing user when user exists', async () => {
      const googleProfile = {
        id: 'google-123',
        emails: [{ value: 'test@example.com' }],
        displayName: 'Test User Updated'
      };

      const existingUser = {
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        googleId: 'google-123',
        accessLevel: 2,
        isActive: true
      };

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(existingUser);
      mockPrisma.user.update = jest.fn().mockResolvedValue({
        ...existingUser,
        name: 'Test User Updated'
      });

      const result = await authService.createOrUpdateUser(googleProfile);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          name: 'Test User Updated',
          email: 'test@example.com'
        }
      });
      expect(result.name).toBe('Test User Updated');
    });
  });

  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const user = {
        id: 'user-123',
        email: 'test@example.com',
        accessLevel: 2
      };

      const token = authService.generateToken(user);

      expect(jwt.sign).toHaveBeenCalledWith(
        {
          userId: 'user-123',
          email: 'test@example.com',
          accessLevel: 2
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      expect(token).toBe('mock-token');
    });
  });

  describe('validateToken', () => {
    it('should validate a valid token', () => {
      const token = 'valid-token';
      
      const result = authService.validateToken(token);

      expect(jwt.verify).toHaveBeenCalledWith(token, process.env.JWT_SECRET);
      expect(result).toEqual({ userId: 'test-user-id', accessLevel: 1 });
    });

    it('should throw error for invalid token', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      expect(() => authService.validateToken('invalid-token')).toThrow('Invalid token');
    });
  });
});