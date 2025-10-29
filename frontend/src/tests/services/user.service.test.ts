import { vi } from 'vitest';
import { userService } from '../../services/user.service';
import { httpClient } from '../../services/httpClient';

// Mock the httpClient
vi.mock('../../services/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('UserService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getUsers', () => {
    it('should fetch all users successfully', async () => {
      const mockUsers = [
        {
          id: 'user-1',
          name: 'User 1',
          email: 'user1@example.com',
          accessLevel: 1,
        },
        {
          id: 'user-2',
          name: 'User 2',
          email: 'user2@example.com',
          accessLevel: 2,
        },
      ];

      const mockResponse = {
        data: { success: true, users: mockUsers },
      };

      vi.mocked(httpClient.get).mockResolvedValue(mockResponse);

      const result = await userService.getUsers();

      expect(httpClient.get).toHaveBeenCalledWith('/users');
      expect(result).toEqual(mockUsers);
    });

    it('should throw error when API call fails', async () => {
      const mockError = new Error('Network error');
      vi.mocked(httpClient.get).mockRejectedValue(mockError);

      await expect(userService.getUsers()).rejects.toThrow('Network error');
    });
  });

  describe('getUsersByAccessLevel', () => {
    it('should fetch users by access level successfully', async () => {
      const accessLevel = 2;
      const mockUsers = [
        { id: 'user-1', name: 'Supervisor 1', accessLevel: 2 },
        { id: 'user-2', name: 'Supervisor 2', accessLevel: 2 },
      ];

      const mockResponse = {
        data: { success: true, users: mockUsers },
      };

      vi.mocked(httpClient.get).mockResolvedValue(mockResponse);

      const result = await userService.getUsersByAccessLevel(accessLevel);

      expect(httpClient.get).toHaveBeenCalledWith(
        `/users/by-level/${accessLevel}`
      );
      expect(result).toEqual(mockUsers);
    });
  });

  describe('createUser', () => {
    it('should create user successfully', async () => {
      const userData = {
        email: 'newuser@example.com',
        name: 'New User',
        googleId: 'google-123',
        accessLevel: 1 as const,
      };

      const mockCreatedUser = {
        id: 'user-456',
        ...userData,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const mockResponse = {
        data: { success: true, user: mockCreatedUser },
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      const result = await userService.createUser(userData);

      expect(httpClient.post).toHaveBeenCalledWith('/users', userData);
      expect(result).toEqual(mockCreatedUser);
    });

    it('should handle validation errors', async () => {
      const userData = {
        email: 'invalid-email',
        name: 'Test User',
        googleId: 'google-123',
        accessLevel: 1 as const,
      };

      const mockError = {
        response: {
          data: { success: false, message: 'Invalid email format' },
        },
      };

      vi.mocked(httpClient.post).mockRejectedValue(mockError);

      await expect(userService.createUser(userData)).rejects.toThrow();
    });
  });

  describe('updateUserAccessLevel', () => {
    it('should update user access level successfully', async () => {
      const userId = 'user-123';
      const newAccessLevel = 3;

      const mockUpdatedUser = {
        id: userId,
        name: 'Test User',
        email: 'test@example.com',
        accessLevel: newAccessLevel,
        isActive: true,
      };

      const mockResponse = {
        data: { success: true, user: mockUpdatedUser },
      };

      vi.mocked(httpClient.put).mockResolvedValue(mockResponse);

      const result = await userService.updateUserAccessLevel(
        userId,
        newAccessLevel
      );

      expect(httpClient.put).toHaveBeenCalledWith(
        `/users/${userId}/access-level`,
        {
          accessLevel: newAccessLevel,
        }
      );
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should handle invalid access level', async () => {
      const userId = 'user-123';
      const invalidAccessLevel = 5;

      const mockError = {
        response: {
          data: { success: false, message: 'Invalid access level' },
        },
      };

      vi.mocked(httpClient.put).mockRejectedValue(mockError);

      await expect(
        userService.updateUserAccessLevel(userId, invalidAccessLevel)
      ).rejects.toThrow();
    });
  });

  describe('assignAreasToUser', () => {
    it('should assign areas to user successfully', async () => {
      const userId = 'user-123';
      const areaIds = ['area-1', 'area-2'];

      const mockResponse = {
        data: { success: true, message: 'Areas assigned successfully' },
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      await userService.assignAreasToUser(userId, areaIds);

      expect(httpClient.post).toHaveBeenCalledWith(
        `/users/${userId}/assign-areas`,
        {
          areaIds,
        }
      );
    });

    it('should handle assignment error for non-level 2 user', async () => {
      const userId = 'user-123';
      const areaIds = ['area-1'];

      const mockError = {
        response: {
          data: {
            success: false,
            message: 'Only level 2 users can be assigned to areas',
          },
        },
      };

      vi.mocked(httpClient.post).mockRejectedValue(mockError);

      await expect(
        userService.assignAreasToUser(userId, areaIds)
      ).rejects.toThrow();
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      const userId = 'user-123';

      const mockResponse = {
        data: { success: true, message: 'User deleted successfully' },
      };

      vi.mocked(httpClient.delete).mockResolvedValue(mockResponse);

      await userService.deleteUser(userId);

      expect(httpClient.delete).toHaveBeenCalledWith(`/users/${userId}`);
    });

    it('should handle delete error when user not found', async () => {
      const userId = 'nonexistent';

      const mockError = {
        response: {
          data: { success: false, message: 'User not found' },
        },
      };

      vi.mocked(httpClient.delete).mockRejectedValue(mockError);

      await expect(userService.deleteUser(userId)).rejects.toThrow();
    });
  });
});
