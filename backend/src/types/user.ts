import { User, BeautyArea, UserAreaAssignment } from '@prisma/client'

export interface CreateUserDto {
  email: string
  name: string
  googleId?: string // Opcional ahora
  accessLevel: 1 | 2 | 3
  assignedAreaIds?: string[] // Para usuarios nivel 1
}

export interface UpdateUserDto {
  name?: string
  email?: string
  accessLevel?: 1 | 2 | 3
  isActive?: boolean
}

export interface UpdateUserAccessLevelDto {
  accessLevel: 1 | 2 | 3
}

export interface AssignAreasDto {
  areaIds: string[]
}

export interface UserWithAreas extends User {
  areaAssignments: (UserAreaAssignment & {
    area: BeautyArea
  })[]
}

export interface UserListResponse {
  users: UserWithAreas[]
  total: number
}

export interface UserFilters {
  accessLevel?: 1 | 2 | 3
  isActive?: boolean
  search?: string
}

export interface UserPermissions {
  canCreateUsers: boolean
  canUpdateUsers: boolean
  canDeleteUsers: boolean
  canAssignAreas: boolean
  canViewAllUsers: boolean
}