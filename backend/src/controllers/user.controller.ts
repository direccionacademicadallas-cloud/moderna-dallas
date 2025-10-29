import { Request, Response } from 'express'
import { UserService } from '../services/user.service'
import { 
  CreateUserDto, 
  UpdateUserDto, 
  UpdateUserAccessLevelDto, 
  AssignAreasDto, 
  UserFilters 
} from '../types/user'

export class UserController {
  /**
   * Create a new user
   * POST /api/users
   */
  static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData: CreateUserDto = req.body
      const creatorAccessLevel = req.user?.accessLevel || 0

      // Validate required fields
      if (!userData.email || !userData.name || !userData.googleId || !userData.accessLevel) {
        res.status(400).json({
          error: 'Missing required fields: email, name, googleId, and accessLevel are required'
        })
        return
      }

      const user = await UserService.createUser(userData, creatorAccessLevel)

      res.status(201).json({
        message: 'User created successfully',
        user
      })
    } catch (error) {
      console.error('Error creating user:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to create user'
      })
    }
  }

  /**
   * Get all users with optional filtering
   * GET /api/users
   */
  static async getUsers(req: Request, res: Response): Promise<void> {
    try {
      const requesterAccessLevel = req.user?.accessLevel || 0
      const requesterId = req.user?.id

      const filters: UserFilters = {
        accessLevel: req.query.accessLevel ? parseInt(req.query.accessLevel as string) as 1 | 2 | 3 : undefined,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        search: req.query.search as string
      }

      const result = await UserService.getUsers(filters, requesterAccessLevel, requesterId)

      res.json(result)
    } catch (error) {
      console.error('Error fetching users:', error)
      res.status(403).json({
        error: error instanceof Error ? error.message : 'Failed to fetch users'
      })
    }
  }

  /**
   * Get user by ID
   * GET /api/users/:id
   */
  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const requesterAccessLevel = req.user?.accessLevel || 0

      // Basic permission check
      if (requesterAccessLevel < 2) {
        res.status(403).json({
          error: 'Insufficient permissions'
        })
        return
      }

      const user = await UserService.getUserById(id)

      if (!user) {
        res.status(404).json({
          error: 'User not found'
        })
        return
      }

      res.json({ user })
    } catch (error) {
      console.error('Error fetching user:', error)
      res.status(500).json({
        error: 'Failed to fetch user'
      })
    }
  }

  /**
   * Update user
   * PUT /api/users/:id
   */
  static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const updateData: UpdateUserDto = req.body
      const updaterAccessLevel = req.user?.accessLevel || 0

      const user = await UserService.updateUser(id, updateData, updaterAccessLevel)

      res.json({
        message: 'User updated successfully',
        user
      })
    } catch (error) {
      console.error('Error updating user:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update user'
      })
    }
  }

  /**
   * Update user access level
   * PATCH /api/users/:id/access-level
   */
  static async updateUserAccessLevel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const accessLevelData: UpdateUserAccessLevelDto = req.body
      const updaterAccessLevel = req.user?.accessLevel || 0

      // Validate access level
      if (!accessLevelData.accessLevel || ![1, 2, 3].includes(accessLevelData.accessLevel)) {
        res.status(400).json({
          error: 'Invalid access level. Must be 1, 2, or 3.'
        })
        return
      }

      const user = await UserService.updateUserAccessLevel(id, accessLevelData, updaterAccessLevel)

      res.json({
        message: 'User access level updated successfully',
        user
      })
    } catch (error) {
      console.error('Error updating user access level:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update user access level'
      })
    }
  }

  /**
   * Delete user
   * DELETE /api/users/:id
   */
  static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const deleterAccessLevel = req.user?.accessLevel || 0

      await UserService.deleteUser(id, deleterAccessLevel)

      res.json({
        message: 'User deleted successfully'
      })
    } catch (error) {
      console.error('Error deleting user:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to delete user'
      })
    }
  }

  /**
   * Assign areas to user (level 2 only)
   * POST /api/users/:id/assign-areas
   */
  static async assignAreasToUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const areasData: AssignAreasDto = req.body
      const assignerAccessLevel = req.user?.accessLevel || 0

      // Validate areas data
      if (!Array.isArray(areasData.areaIds)) {
        res.status(400).json({
          error: 'areaIds must be an array'
        })
        return
      }

      const user = await UserService.assignAreasToUser(id, areasData, assignerAccessLevel)

      res.json({
        message: 'Areas assigned successfully',
        user
      })
    } catch (error) {
      console.error('Error assigning areas to user:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to assign areas'
      })
    }
  }

  /**
   * Get users by access level
   * GET /api/users/by-level/:level
   */
  static async getUsersByAccessLevel(req: Request, res: Response): Promise<void> {
    try {
      const level = parseInt(req.params.level) as 1 | 2 | 3
      const requesterAccessLevel = req.user?.accessLevel || 0

      // Validate level parameter
      if (![1, 2, 3].includes(level)) {
        res.status(400).json({
          error: 'Invalid access level. Must be 1, 2, or 3.'
        })
        return
      }

      const users = await UserService.getUsersByAccessLevel(level, requesterAccessLevel)

      res.json({ users })
    } catch (error) {
      console.error('Error fetching users by access level:', error)
      res.status(403).json({
        error: error instanceof Error ? error.message : 'Failed to fetch users'
      })
    }
  }

  /**
   * Toggle user active status
   * PATCH /api/users/:id/toggle-status
   */
  static async toggleUserStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const { isActive } = req.body
      const updaterAccessLevel = req.user?.accessLevel || 0

      // Validate isActive parameter
      if (typeof isActive !== 'boolean') {
        res.status(400).json({
          error: 'isActive must be a boolean value'
        })
        return
      }

      const user = await UserService.toggleUserStatus(id, isActive, updaterAccessLevel)

      res.json({
        message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
        user
      })
    } catch (error) {
      console.error('Error toggling user status:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update user status'
      })
    }
  }

  /**
   * Get current user permissions
   * GET /api/users/permissions
   */
  static async getUserPermissions(req: Request, res: Response): Promise<void> {
    try {
      const accessLevel = req.user?.accessLevel || 0
      const permissions = UserService.getUserPermissions(accessLevel)

      res.json({ permissions })
    } catch (error) {
      console.error('Error fetching user permissions:', error)
      res.status(500).json({
        error: 'Failed to fetch permissions'
      })
    }
  }
}