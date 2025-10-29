import {
  UserWithAreas,
  UserListResponse,
  CreateUserDto,
  UpdateUserDto,
  UpdateUserAccessLevelDto,
  AssignAreasDto,
  UserFilters,
} from '../types/user';
import httpClient from './httpClient';

class UserService {
  private static instance: UserService;

  private constructor() {}

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  public async getUsers(filters?: UserFilters): Promise<UserListResponse> {
    const params = new URLSearchParams();

    if (filters?.accessLevel) {
      params.append('accessLevel', filters.accessLevel.toString());
    }
    if (filters?.isActive !== undefined) {
      params.append('isActive', filters.isActive.toString());
    }
    if (filters?.search) {
      params.append('search', filters.search);
    }

    return httpClient.get(`/users?${params.toString()}`);
  }

  public async getUserById(userId: string): Promise<UserWithAreas> {
    const response = await httpClient.get(`/users/${userId}`);
    return response.user;
  }

  public async createUser(userData: CreateUserDto): Promise<UserWithAreas> {
    const response = await httpClient.post('/users', userData);
    return response.user;
  }

  public async updateUser(
    userId: string,
    userData: UpdateUserDto
  ): Promise<UserWithAreas> {
    const response = await httpClient.put(`/users/${userId}`, userData);
    return response.user;
  }

  public async updateUserAccessLevel(
    userId: string,
    data: UpdateUserAccessLevelDto
  ): Promise<UserWithAreas> {
    const response = await httpClient.patch(
      `/users/${userId}/access-level`,
      data
    );
    return response.user;
  }

  public async assignAreas(
    userId: string,
    data: AssignAreasDto
  ): Promise<UserWithAreas> {
    const response = await httpClient.post(
      `/users/${userId}/assign-areas`,
      data
    );
    return response.user;
  }

  public async deleteUser(userId: string): Promise<void> {
    await httpClient.delete(`/users/${userId}`);
  }

  public async toggleUserStatus(userId: string): Promise<UserWithAreas> {
    const response = await httpClient.patch(`/users/${userId}/toggle-status`);
    return response.user;
  }
}

export default UserService.getInstance();
