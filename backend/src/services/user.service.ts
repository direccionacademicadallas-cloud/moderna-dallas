import { PrismaClient } from '@prisma/client'
import { 
  CreateUserDto, 
  UpdateUserDto, 
  UpdateUserAccessLevelDto, 
  AssignAreasDto, 
  UserWithAreas, 
  UserListResponse, 
  UserFilters,
  UserPermissions 
} from '../types/user'

const prisma = new PrismaClient()

export class UserService {
  /**
   * Create a new user
   * Requires access level 3 (Director)
   */
  static async createUser(userData: CreateUserDto, creatorAccessLevel: number): Promise<UserWithAreas> {
    // Validate permissions
    if (creatorAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can create users.')
    }

    // Validate access level
    if (![1, 2, 3].includes(userData.accessLevel)) {
      throw new Error('Invalid access level. Must be 1, 2, or 3.')
    }

    // Generate Google ID if not provided
    const googleId = userData.googleId || `manual-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: userData.email },
          { googleId: googleId }
        ]
      }
    })

    if (existingUser) {
      throw new Error('User already exists with this email or Google ID.')
    }

    // Validate areas for level 1 users
    if (userData.accessLevel === 1 && userData.assignedAreaIds && userData.assignedAreaIds.length > 0) {
      const areas = await prisma.beautyArea.findMany({
        where: {
          id: { in: userData.assignedAreaIds },
          isActive: true
        }
      })

      if (areas.length !== userData.assignedAreaIds.length) {
        throw new Error('One or more areas not found or inactive.')
      }
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        name: userData.name,
        googleId: googleId,
        accessLevel: userData.accessLevel,
        isActive: true,
      },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    // Assign areas for level 1 users
    if (userData.accessLevel === 1 && userData.assignedAreaIds && userData.assignedAreaIds.length > 0) {
      await prisma.userAreaAssignment.createMany({
        data: userData.assignedAreaIds.map(areaId => ({
          userId: user.id,
          areaId
        }))
      })

      // Fetch user with area assignments
      const userWithAreas = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          areaAssignments: {
            include: {
              area: true,
            },
          },
        },
      })

      return userWithAreas as UserWithAreas
    }

    return user as UserWithAreas
  }

  /**
   * Update user information
   * Requires access level 3 (Director)
   */
  static async updateUser(
    userId: string, 
    updateData: UpdateUserDto, 
    updaterAccessLevel: number
  ): Promise<UserWithAreas> {
    // Validate permissions
    if (updaterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can update users.')
    }

    // Validate access level if provided
    if (updateData.accessLevel && ![1, 2, 3].includes(updateData.accessLevel)) {
      throw new Error('Invalid access level. Must be 1, 2, or 3.')
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      throw new Error('User not found.')
    }

    // Check for email conflicts if email is being updated
    if (updateData.email && updateData.email !== existingUser.email) {
      const emailConflict = await prisma.user.findUnique({
        where: { email: updateData.email }
      })

      if (emailConflict) {
        throw new Error('Email already in use by another user.')
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    return updatedUser as UserWithAreas
  }

  /**
   * Update user access level
   * Requires access level 3 (Director)
   */
  static async updateUserAccessLevel(
    userId: string, 
    accessLevelData: UpdateUserAccessLevelDto, 
    updaterAccessLevel: number
  ): Promise<UserWithAreas> {
    // Validate permissions
    if (updaterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can modify access levels.')
    }

    // Validate access level
    if (![1, 2, 3].includes(accessLevelData.accessLevel)) {
      throw new Error('Invalid access level. Must be 1, 2, or 3.')
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      throw new Error('User not found.')
    }

    // If changing from level 2 to another level, remove area assignments
    if (existingUser.accessLevel === 2 && accessLevelData.accessLevel !== 2) {
      await prisma.userAreaAssignment.deleteMany({
        where: { userId }
      })
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { accessLevel: accessLevelData.accessLevel },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    return updatedUser as UserWithAreas
  }

  /**
   * Delete a user
   * Requires access level 3 (Director)
   */
  static async deleteUser(userId: string, deleterAccessLevel: number): Promise<void> {
    // Validate permissions
    if (deleterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can delete users.')
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        createdExams: true
      }
    })

    if (!existingUser) {
      throw new Error('User not found.')
    }

    // Check if user has created exams
    if (existingUser.createdExams.length > 0) {
      throw new Error('Cannot delete user with existing exams. Please reassign or delete exams first.')
    }

    // Delete user (area assignments will be deleted automatically due to cascade)
    await prisma.user.delete({
      where: { id: userId }
    })
  }

  /**
   * Assign areas to a level 2 user
   * Requires access level 3 (Director)
   */
  static async assignAreasToUser(
    userId: string, 
    areasData: AssignAreasDto, 
    assignerAccessLevel: number
  ): Promise<UserWithAreas> {
    // Validate permissions
    if (assignerAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can assign areas.')
    }

    // Check if user exists and is level 2
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      throw new Error('User not found.')
    }

    if (user.accessLevel !== 2) {
      throw new Error('Areas can only be assigned to level 2 users (supervisors).')
    }

    // Validate that all areas exist
    const areas = await prisma.beautyArea.findMany({
      where: {
        id: { in: areasData.areaIds },
        isActive: true
      }
    })

    if (areas.length !== areasData.areaIds.length) {
      throw new Error('One or more areas not found or inactive.')
    }

    // Remove existing assignments
    await prisma.userAreaAssignment.deleteMany({
      where: { userId }
    })

    // Create new assignments
    if (areasData.areaIds.length > 0) {
      await prisma.userAreaAssignment.createMany({
        data: areasData.areaIds.map(areaId => ({
          userId,
          areaId
        }))
      })
    }

    // Return updated user with areas
    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    return updatedUser as UserWithAreas
  }

  /**
   * Get user by ID with areas
   */
  static async getUserById(userId: string): Promise<UserWithAreas | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    return user as UserWithAreas | null
  }

  /**
   * Get all users with optional filtering
   * Access level 3 can see all users
   * Access level 2 can see users in their areas
   * Access level 1 cannot access this function
   */
  static async getUsers(
    filters: UserFilters = {}, 
    requesterAccessLevel: number,
    requesterId?: string
  ): Promise<UserListResponse> {
    // Validate permissions
    if (requesterAccessLevel < 2) {
      throw new Error('Insufficient permissions. Only supervisors and directors can view user lists.')
    }

    let whereClause: any = {}

    // Apply filters
    if (filters.accessLevel) {
      whereClause.accessLevel = filters.accessLevel
    }

    if (filters.isActive !== undefined) {
      whereClause.isActive = filters.isActive
    }

    if (filters.search) {
      whereClause.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } }
      ]
    }

    // For level 2 users, they can only see users in their areas
    if (requesterAccessLevel === 2 && requesterId) {
      const requesterAreas = await prisma.userAreaAssignment.findMany({
        where: { userId: requesterId },
        select: { areaId: true }
      })

      const areaIds = requesterAreas.map((assignment: { areaId: string }) => assignment.areaId)

      // Add condition to only show users who have assignments in the same areas
      whereClause.OR = [
        // Level 1 users who created exams in requester's areas
        {
          accessLevel: 1,
          createdExams: {
            some: {
              areaId: { in: areaIds }
            }
          }
        },
        // Other level 2 users with overlapping area assignments
        {
          accessLevel: 2,
          areaAssignments: {
            some: {
              areaId: { in: areaIds }
            }
          }
        }
      ]
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
      orderBy: [
        { accessLevel: 'desc' },
        { name: 'asc' }
      ]
    })

    return {
      users: users as UserWithAreas[],
      total: users.length
    }
  }

  /**
   * Get users by access level
   */
  static async getUsersByAccessLevel(
    accessLevel: 1 | 2 | 3, 
    requesterAccessLevel: number
  ): Promise<UserWithAreas[]> {
    // Validate permissions
    if (requesterAccessLevel < 2) {
      throw new Error('Insufficient permissions. Only supervisors and directors can view user lists.')
    }

    const users = await prisma.user.findMany({
      where: { 
        accessLevel,
        isActive: true
      },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
      orderBy: { name: 'asc' }
    })

    return users as UserWithAreas[]
  }

  /**
   * Get user permissions based on access level
   */
  static getUserPermissions(accessLevel: number): UserPermissions {
    return {
      canCreateUsers: accessLevel >= 3,
      canUpdateUsers: accessLevel >= 3,
      canDeleteUsers: accessLevel >= 3,
      canAssignAreas: accessLevel >= 3,
      canViewAllUsers: accessLevel >= 2
    }
  }

  /**
   * Activate or deactivate user
   * Requires access level 3 (Director)
   */
  static async toggleUserStatus(
    userId: string, 
    isActive: boolean, 
    updaterAccessLevel: number
  ): Promise<UserWithAreas> {
    // Validate permissions
    if (updaterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can change user status.')
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      throw new Error('User not found.')
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    return updatedUser as UserWithAreas
  }
}