import request from 'supertest';
import express from 'express';
import { userRoutes } from '../../routes/user.routes';
import { UserService } from '../../services/user.service';
import { authMiddleware } from '../../middleware/auth.middleware';

// Mock the UserService and auth middleware
jest.mock('../../services/user.service');
jest.mock('../../middleware/auth.middleware');

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

describe('User Integration Tests', () => {
  let mockUserService: jest.Mocked<UserService>;

  beforeEach(() => {
    mockUserService = new UserService() as jest.Mocked<UserService>;
    jest.clearAllMocks();
  });

  describe('GET /api/users', () => {
    it('should return all users for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const mockUsers = [
        { id: 'user-1', name: 'User 1', email: 'user1@example.com', accessLevel: 1 },
        { id: 'user-2', name: 'User 2', email: 'user2@example.com', accessLevel: 2 }
      ];

      mockUserService.getAllUsers = jest.fn().mockResolvedValue(mockUsers);

      const response = await request(app)
        .get('/api/users');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.users).toEqual(mockUsers);
    });

    it('should return 403 for non-level 3 user', async () => {
      // Mock level 2 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 2 };
        next();
      });

      const response = await request(app)
        .get('/api/users');

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/users', () => {
    it('should create user for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const userData = {
        email: 'newuser@example.com',
        name: 'New User',
        googleId: 'google-123',
        accessLevel: 1
      };

      const mockCreatedUser = {
        id: 'user-456',
        ...userData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockUserService.createUser = jest.fn().mockResolvedValue(mockCreatedUser);

      const response = await request(app)
        .post('/api/users')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe(userData.email);
      expect(mockUserService.createUser).toHaveBeenCalledWith(userData);
    });

    it('should return 400 for invalid user data', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const response = await request(app)
        .post('/api/users')
        .send({ email: 'invalid-email' }); // Invalid data

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/users/:id/access-level', () => {
    it('should update user access level for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const userId = 'user-456';
      const newAccessLevel = 2;

      const mockUpdatedUser = {
        id: userId,
        name: 'Test User',
        email: 'test@example.com',
        accessLevel: newAccessLevel,
        isActive: true
      };

      mockUserService.updateUserAccessLevel = jest.fn().mockResolvedValue(mockUpdatedUser);

      const response = await request(app)
        .put(`/api/users/${userId}/access-level`)
        .send({ accessLevel: newAccessLevel });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.accessLevel).toBe(newAccessLevel);
      expect(mockUserService.updateUserAccessLevel).toHaveBeenCalledWith(userId, newAccessLevel);
    });

    it('should return 400 for invalid access level', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const response = await request(app)
        .put('/api/users/user-456/access-level')
        .send({ accessLevel: 5 }); // Invalid access level

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/users/:id/assign-areas', () => {
    it('should assign areas to level 2 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const userId = 'user-456';
      const areaIds = ['area-1', 'area-2'];

      mockUserService.assignAreasToUser = jest.fn().mockResolvedValue(undefined);

      const response = await request(app)
        .post(`/api/users/${userId}/assign-areas`)
        .send({ areaIds });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockUserService.assignAreasToUser).toHaveBeenCalledWith(userId, areaIds);
    });

    it('should return 400 for invalid area assignment', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      mockUserService.assignAreasToUser = jest.fn().mockRejectedValue(
        new Error('Only level 2 users can be assigned to areas')
      );

      const response = await request(app)
        .post('/api/users/user-456/assign-areas')
        .send({ areaIds: ['area-1'] });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete user for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const userId = 'user-456';
      mockUserService.deleteUser = jest.fn().mockResolvedValue(undefined);

      const response = await request(app)
        .delete(`/api/users/${userId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockUserService.deleteUser).toHaveBeenCalledWith(userId);
    });

    it('should return 404 when user not found', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      mockUserService.deleteUser = jest.fn().mockRejectedValue(
        new Error('User not found')
      );

      const response = await request(app)
        .delete('/api/users/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/users/by-level/:level', () => {
    it('should return users by access level', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const accessLevel = 2;
      const mockUsers = [
        { id: 'user-1', name: 'Supervisor 1', accessLevel: 2 },
        { id: 'user-2', name: 'Supervisor 2', accessLevel: 2 }
      ];

      mockUserService.getUsersByAccessLevel = jest.fn().mockResolvedValue(mockUsers);

      const response = await request(app)
        .get(`/api/users/by-level/${accessLevel}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.users).toEqual(mockUsers);
      expect(mockUserService.getUsersByAccessLevel).toHaveBeenCalledWith(accessLevel);
    });
  });
});