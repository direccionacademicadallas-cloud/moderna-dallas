import {
  BeautyArea,
  AreaListResponse,
  CreateAreaDto,
  UpdateAreaDto,
  AreaFilters,
  AreaWithStats,
} from '../types/area';
import httpClient from './httpClient';

class AreaService {
  private static instance: AreaService;

  private constructor() {}

  public static getInstance(): AreaService {
    if (!AreaService.instance) {
      AreaService.instance = new AreaService();
    }
    return AreaService.instance;
  }

  public async getAreas(filters?: AreaFilters): Promise<AreaListResponse> {
    const params = new URLSearchParams();

    if (filters?.isActive !== undefined) {
      params.append('isActive', filters.isActive.toString());
    }
    if (filters?.search) {
      params.append('search', filters.search);
    }

    return httpClient.get(`/areas?${params.toString()}`);
  }

  public async getAreaById(areaId: string): Promise<BeautyArea> {
    const response = await httpClient.get(`/areas/${areaId}`);
    return response.area;
  }

  public async getAreaWithStats(areaId: string): Promise<AreaWithStats> {
    const response = await httpClient.get(`/areas/${areaId}/stats`);
    return response.area;
  }

  public async createArea(areaData: CreateAreaDto): Promise<BeautyArea> {
    const response = await httpClient.post('/areas', areaData);
    return response.area;
  }

  public async updateArea(
    areaId: string,
    areaData: UpdateAreaDto
  ): Promise<BeautyArea> {
    const response = await httpClient.put(`/areas/${areaId}`, areaData);
    return response.area;
  }

  public async deleteArea(areaId: string): Promise<void> {
    await httpClient.delete(`/areas/${areaId}`);
  }

  public async toggleAreaStatus(areaId: string): Promise<BeautyArea> {
    const response = await httpClient.patch(`/areas/${areaId}/toggle-status`);
    return response.area;
  }

  public async getActiveAreas(): Promise<BeautyArea[]> {
    const response = await httpClient.get('/areas/active');
    return response.areas;
  }
}

export default AreaService.getInstance();
