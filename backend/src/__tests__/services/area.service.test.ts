import { AreaService } from '../../services/area.service';
import { PrismaClient } from '@prisma/client';

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('AreaService', () => {
  let areaService: AreaService;

  beforeEach(() => {
    areaService = new AreaService();
    jest.clearAllMocks();
  });

  describe('createArea', () => {
    it('should create a new area successfully', async () => {
      const areaData = {
        name: 'Nueva Área',
        description: 'Descripción de la nueva área'
      };

      const mockArea = {
        id: 'area-123',
        name: areaData.name,
        description: areaData.description,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.beautyArea.create = jest.fn().mockResolvedValue(mockArea);

      const result = await areaService.createArea(areaData);

      expect(mockPrisma.beautyArea.create).toHaveBeenCalledWith({
        data: areaData
      });
      expect(result.name).toBe(areaData.name);
      expect(result.isActive).toBe(true);
    });

    it('should throw error if area name already exists', async () => {
      const areaData = {
        name: 'Maquillaje',
        description: 'Área existente'
      };

      mockPrisma.beautyArea.findFirst = jest.fn().mockResolvedValue({
        id: 'existing-area',
        name: 'Maquillaje'
      });

      await expect(areaService.createArea(areaData)).rejects.toThrow('Area already exists');
    });
  });

  describe('updateArea', () => {
    it('should update area successfully', async () => {
      const areaId = 'area-123';
      const updateData = {
        name: 'Área Actualizada',
        description: 'Nueva descripción'
      };

      const existingArea = {
        id: areaId,
        name: 'Área Original',
        description: 'Descripción original',
        isActive: true
      };

      const updatedArea = {
        ...existingArea,
        ...updateData,
        updatedAt: new Date()
      };

      mockPrisma.beautyArea.findUnique = jest.fn().mockResolvedValue(existingArea);
      mockPrisma.beautyArea.update = jest.fn().mockResolvedValue(updatedArea);

      const result = await areaService.updateArea(areaId, updateData);

      expect(mockPrisma.beautyArea.update).toHaveBeenCalledWith({
        where: { id: areaId },
        data: updateData
      });
      expect(result.name).toBe(updateData.name);
    });

    it('should throw error if area not found', async () => {
      mockPrisma.beautyArea.findUnique = jest.fn().mockResolvedValue(null);

      await expect(areaService.updateArea('nonexistent', { name: 'Test' }))
        .rejects.toThrow('Area not found');
    });
  });

  describe('deleteArea', () => {
    it('should delete area successfully when no active exams exist', async () => {
      const areaId = 'area-123';

      mockPrisma.beautyArea.findUnique = jest.fn().mockResolvedValue({
        id: areaId,
        name: 'Test Area',
        isActive: true
      });

      mockPrisma.exam.findFirst = jest.fn().mockResolvedValue(null);
      mockPrisma.beautyArea.update = jest.fn().mockResolvedValue({
        id: areaId,
        isActive: false
      });

      await areaService.deleteArea(areaId);

      expect(mockPrisma.beautyArea.update).toHaveBeenCalledWith({
        where: { id: areaId },
        data: { isActive: false }
      });
    });

    it('should throw error if area has active exams', async () => {
      const areaId = 'area-123';

      mockPrisma.beautyArea.findUnique = jest.fn().mockResolvedValue({
        id: areaId,
        name: 'Test Area'
      });

      mockPrisma.exam.findFirst = jest.fn().mockResolvedValue({
        id: 'exam-123',
        areaId
      });

      await expect(areaService.deleteArea(areaId))
        .rejects.toThrow('Cannot delete area with active exams');
    });
  });

  describe('getActiveAreas', () => {
    it('should return all active areas', async () => {
      const mockAreas = [
        { id: 'area-1', name: 'Maquillaje', isActive: true },
        { id: 'area-2', name: 'Peinados', isActive: true }
      ];

      mockPrisma.beautyArea.findMany = jest.fn().mockResolvedValue(mockAreas);

      const result = await areaService.getActiveAreas();

      expect(mockPrisma.beautyArea.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { name: 'asc' }
      });
      expect(result).toEqual(mockAreas);
    });
  });

  describe('getAreasByUser', () => {
    it('should return all areas for level 3 user', async () => {
      const userId = 'user-123';
      const mockUser = {
        id: userId,
        accessLevel: 3
      };

      const mockAreas = [
        { id: 'area-1', name: 'Maquillaje' },
        { id: 'area-2', name: 'Peinados' }
      ];

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(mockUser);
      mockPrisma.beautyArea.findMany = jest.fn().mockResolvedValue(mockAreas);

      const result = await areaService.getAreasByUser(userId);

      expect(result).toEqual(mockAreas);
    });

    it('should return assigned areas for level 2 user', async () => {
      const userId = 'user-456';
      const mockUser = {
        id: userId,
        accessLevel: 2,
        assignedAreas: [
          { area: { id: 'area-1', name: 'Maquillaje' } }
        ]
      };

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(mockUser);

      const result = await areaService.getAreasByUser(userId);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        include: { assignedAreas: { include: { area: true } } }
      });
      expect(result).toEqual([{ id: 'area-1', name: 'Maquillaje' }]);
    });

    it('should return empty array for level 1 user', async () => {
      const userId = 'user-789';
      const mockUser = {
        id: userId,
        accessLevel: 1
      };

      mockPrisma.user.findUnique = jest.fn().mockResolvedValue(mockUser);

      const result = await areaService.getAreasByUser(userId);

      expect(result).toEqual([]);
    });
  });
});