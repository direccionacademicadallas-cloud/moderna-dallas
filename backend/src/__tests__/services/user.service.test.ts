import { UserService } from '../../services/user.service';
import { PrismaClient } from '@prisma/client';

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        email: 'newuser@example.com',
        name: 'New User',
        googleId: 'google-456',
        accessLevel: 1 as const
      };

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(null);
      mockPrisma.user.create = jest.fn().mockResolvedValue({
        id: 'user-456',
        ...userData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const result = await userService.createUser(userData);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: userData.email }
      });
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: userData
      });
      expect(result.email).toBe(userData.email);
    });

    it('should throw error if user already exists', async () => {
      const userData = {
        email: 'existing@example.com',
        name: 'Existing User',
        googleId: 'google-789',
        accessLevel: 1 as const
      };

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue({
        id: 'existing-user',
        ...userData
      });

      await expect(userService.createUser(userData)).rejects.toThrow('User already exists');
    });
  });

  describe('updateUserAccessLevel', () => {
    it('should update user access level successfully', async () => {
      const userId = 'user-123';
      const newAccessLevel = 3;

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue({
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
        accessLevel: 1
      });

      mockPrisma.user.update = jest.fn().mockResolvedValue({
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
        accessLevel: newAccessLevel
      });

      const result = await userService.updateUserAccessLevel(userId, newAccessLevel);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { accessLevel: newAccessLevel }
      });
      expect(result.accessLevel).toBe(newAccessLevel);
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(null);

      await expect(userService.updateUserAccessLevel('nonexistent', 2))
        .rejects.toThrow('User not found');
    });
  });

  describe('assignAreasToUser', () => {
    it('should assign areas to level 2 user successfully', async () => {
      const userId = 'user-123';
      const areaIds = ['area-1', 'area-2'];

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue({
        id: userId,
        accessLevel: 2,
        email: 'supervisor@example.com',
        name: 'Supervisor'
      });

      mockPrisma.userAreaAssignment.deleteMany = jest.fn().mockResolvedValue({ count: 0 });
      mockPrisma.userAreaAssignment.createMany = jest.fn().mockResolvedValue({ count: 2 });

      await userService.assignAreasToUser(userId, areaIds);

      expect(mockPrisma.userAreaAssignment.deleteMany).toHaveBeenCalledWith({
        where: { userId }
      });
      expect(mockPrisma.userAreaAssignment.createMany).toHaveBeenCalledWith({
        data: areaIds.map(areaId => ({ userId, areaId }))
      });
    });

    it('should throw error for non-level 2 user', async () => {
      mockPrisma.user.findUnique = jest.fn().mockResolvedValue({
        id: 'user-123',
        accessLevel: 1,
        email: 'teacher@example.com',
        name: 'Teacher'
      });

      await expect(userService.assignAreasToUser('user-123', ['area-1']))
        .rejects.toThrow('Only level 2 users can be assigned to areas');
    });
  });

  describe('getUsersByAccessLevel', () => {
    it('should return users filtered by access level', async () => {
      const accessLevel = 2;
      const mockUsers = [
        { id: 'user-1', accessLevel: 2, name: 'Supervisor 1' },
        { id: 'user-2', accessLevel: 2, name: 'Supervisor 2' }
      ];

      mockPrisma.user.findMany = jest.fn().mockResolvedValue(mockUsers);

      const result = await userService.getUsersByAccessLevel(accessLevel);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        where: { accessLevel, isActive: true },
        include: { assignedAreas: { include: { area: true } } }
      });
      expect(result).toEqual(mockUsers);
    });
  });
});