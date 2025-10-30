import { vi } from 'vitest';
import { areaService } from '../../services/area.service';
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

describe('AreaService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAreas', () => {
    it('should fetch areas successfully', async () => {
      const mockAreas = [
        {
          id: 'area-1',
          name: 'Maquillaje',
          description: 'Área de maquillaje',
          isActive: true,
        },
        {
          id: 'area-2',
          name: 'Peinados',
          description: 'Área de peinados',
          isActive: true,
        },
      ];

      const mockResponse = {
        data: { success: true, areas: mockAreas },
      };

      vi.mocked(httpClient.get).mockResolvedValue(mockResponse);

      const result = await areaService.getAreas();

      expect(httpClient.get).toHaveBeenCalledWith('/areas');
      expect(result).toEqual(mockAreas);
    });

    it('should throw error when API call fails', async () => {
      const mockError = new Error('Network error');
      vi.mocked(httpClient.get).mockRejectedValue(mockError);

      await expect(areaService.getAreas()).rejects.toThrow('Network error');
    });
  });

  describe('getAreasByUser', () => {
    it('should fetch user areas successfully', async () => {
      const userId = 'user-123';
      const mockAreas = [
        {
          id: 'area-1',
          name: 'Maquillaje',
          description: 'Área de maquillaje',
          isActive: true,
        },
      ];

      const mockResponse = {
        data: { success: true, areas: mockAreas },
      };

      vi.mocked(httpClient.get).mockResolvedValue(mockResponse);

      const result = await areaService.getAreasByUser(userId);

      expect(httpClient.get).toHaveBeenCalledWith(`/areas/user/${userId}`);
      expect(result).toEqual(mockAreas);
    });
  });

  describe('createArea', () => {
    it('should create area successfully', async () => {
      const areaData = {
        name: 'Nueva Área',
        description: 'Descripción de la nueva área',
      };

      const mockCreatedArea = {
        id: 'area-123',
        ...areaData,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const mockResponse = {
        data: { success: true, area: mockCreatedArea },
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      const result = await areaService.createArea(areaData);

      expect(httpClient.post).toHaveBeenCalledWith('/areas', areaData);
      expect(result).toEqual(mockCreatedArea);
    });

    it('should handle validation errors', async () => {
      const areaData = {
        name: '',
        description: 'Test',
      };

      const mockError = {
        response: {
          data: { success: false, message: 'Name is required' },
        },
      };

      vi.mocked(httpClient.post).mockRejectedValue(mockError);

      await expect(areaService.createArea(areaData)).rejects.toThrow();
    });
  });

  describe('updateArea', () => {
    it('should update area successfully', async () => {
      const areaId = 'area-123';
      const updateData = {
        name: 'Área Actualizada',
        description: 'Nueva descripción',
      };

      const mockUpdatedArea = {
        id: areaId,
        ...updateData,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const mockResponse = {
        data: { success: true, area: mockUpdatedArea },
      };

      vi.mocked(httpClient.put).mockResolvedValue(mockResponse);

      const result = await areaService.updateArea(areaId, updateData);

      expect(httpClient.put).toHaveBeenCalledWith(
        `/areas/${areaId}`,
        updateData
      );
      expect(result).toEqual(mockUpdatedArea);
    });
  });

  describe('deleteArea', () => {
    it('should delete area successfully', async () => {
      const areaId = 'area-123';

      const mockResponse = {
        data: { success: true, message: 'Area deleted successfully' },
      };

      vi.mocked(httpClient.delete).mockResolvedValue(mockResponse);

      await areaService.deleteArea(areaId);

      expect(httpClient.delete).toHaveBeenCalledWith(`/areas/${areaId}`);
    });

    it('should handle delete error when area has active exams', async () => {
      const areaId = 'area-123';

      const mockError = {
        response: {
          data: {
            success: false,
            message: 'Cannot delete area with active exams',
          },
        },
      };

      vi.mocked(httpClient.delete).mockRejectedValue(mockError);

      await expect(areaService.deleteArea(areaId)).rejects.toThrow();
    });
  });
});
