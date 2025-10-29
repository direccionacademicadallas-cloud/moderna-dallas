export interface CreateUserDto {
  email: string;
  name: string;
  googleId?: string; // Opcional ahora
  accessLevel: 1 | 2 | 3;
  assignedAreaIds?: string[]; // Para usuarios nivel 1
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  accessLevel?: 1 | 2 | 3;
  isActive?: boolean;
}

export interface UpdateUserAccessLevelDto {
  accessLevel: 1 | 2 | 3;
}

export interface AssignAreasDto {
  areaIds: string[];
}

export interface UserAreaAssignment {
  id: string;
  userId: string;
  areaId: string;
  assignedAt: string;
  area: BeautyArea;
}

export interface BeautyArea {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserWithAreas {
  id: string;
  email: string;
  name: string;
  googleId: string;
  accessLevel: 1 | 2 | 3;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  areaAssignments: UserAreaAssignment[];
}

export interface UserListResponse {
  users: UserWithAreas[];
  total: number;
}

export interface UserFilters {
  accessLevel?: 1 | 2 | 3;
  isActive?: boolean;
  search?: string;
}

export interface UserPermissions {
  canCreateUsers: boolean;
  canUpdateUsers: boolean;
  canDeleteUsers: boolean;
  canAssignAreas: boolean;
  canViewAllUsers: boolean;
}
