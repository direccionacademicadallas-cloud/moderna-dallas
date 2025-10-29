import request from 'supertest';
import express from 'express';
import { areaRoutes } from '../../routes/area.routes';
import { AreaService } from '../../services/area.service';
import { authMiddleware } from '../../middleware/auth.middleware';

// Mock the AreaService and auth middleware
jest.mock('../../services/area.service');
jest.mock('../../middleware/auth.middleware');

const app = express();
app.use(express.json());
app.use('/api/areas', areaRoutes);

describe('Area Integration Tests', () => {
  let mockAreaService: jest.Mocked<AreaService>;

  beforeEach(() => {
    mockAreaService = new AreaService() as jest.Mocked<AreaService>;
    jest.clearAllMocks();
  });

  describe('GET /api/areas', () => {
    it('should return areas for authenticated user', async () => {
      // Mock level 2 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 2 };
        next();
      });

      const mockAreas = [
        { id: 'area-1', name: 'Maquillaje', description: 'Área de maquillaje', isActive: true },
        { id: 'area-2', name: 'Peinados', description: 'Área de peinados', isActive: true }
      ];

      mockAreaService.getAreasByUser = jest.fn().mockResolvedValue(mockAreas);

      const response = await request(app)
        .get('/api/areas');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.areas).toEqual(mockAreas);
      expect(mockAreaService.getAreasByUser).toHaveBeenCalledWith('user-123');
    });

    it('should return 401 for unauthenticated user', async () => {
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        res.status(401).json({ success: false, message: 'Unauthorized' });
      });

      const response = await request(app)
        .get('/api/areas');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/areas', () => {
    it('should create area for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const areaData = {
        name: 'Nueva Área',
        description: 'Descripción de la nueva área'
      };

      const mockCreatedArea = {
        id: 'area-123',
        ...areaData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockAreaService.createArea = jest.fn().mockResolvedValue(mockCreatedArea);

      const response = await request(app)
        .post('/api/areas')
        .send(areaData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.area.name).toBe(areaData.name);
      expect(mockAreaService.createArea).toHaveBeenCalledWith(areaData);
    });

    it('should return 403 for non-level 3 user', async () => {
      // Mock level 2 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 2 };
        next();
      });

      const response = await request(app)
        .post('/api/areas')
        .send({ name: 'Test Area', description: 'Test' });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid area data', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const response = await request(app)
        .post('/api/areas')
        .send({ name: '' }); // Invalid empty name

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/areas/:id', () => {
    it('should update area for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const areaId = 'area-123';
      const updateData = {
        name: 'Área Actualizada',
        description: 'Nueva descripción'
      };

      const mockUpdatedArea = {
        id: areaId,
        ...updateData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockAreaService.updateArea = jest.fn().mockResolvedValue(mockUpdatedArea);

      const response = await request(app)
        .put(`/api/areas/${areaId}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.area.name).toBe(updateData.name);
      expect(mockAreaService.updateArea).toHaveBeenCalledWith(areaId, updateData);
    });
  });

  describe('DELETE /api/areas/:id', () => {
    it('should delete area for level 3 user', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const areaId = 'area-123';
      mockAreaService.deleteArea = jest.fn().mockResolvedValue(undefined);

      const response = await request(app)
        .delete(`/api/areas/${areaId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockAreaService.deleteArea).toHaveBeenCalledWith(areaId);
    });

    it('should return 400 when trying to delete area with active exams', async () => {
      // Mock level 3 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 3 };
        next();
      });

      const areaId = 'area-123';
      mockAreaService.deleteArea = jest.fn().mockRejectedValue(
        new Error('Cannot delete area with active exams')
      );

      const response = await request(app)
        .delete(`/api/areas/${areaId}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('active exams');
    });
  });
});