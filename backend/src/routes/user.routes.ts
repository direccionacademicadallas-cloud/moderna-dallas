import { Router } from 'express'
import { UserController } from '../controllers/user.controller'
import { authenticateToken, requireAccessLevel } from '../middleware/auth.middleware'
import {
  validateCreateUser,
  validateUpdateUser,
  validateAccessLevelUpdate,
  validateAreaAssignment,
  validateUserIdParam,
  validateAccessLevelParam,
  validateToggleStatus
} from '../middleware/validation.middleware'

const router = Router()

// Apply authentication middleware to all routes
router.use(authenticateToken)

/**
 * User management routes
 */

// Get current user permissions
router.get('/permissions', UserController.getUserPermissions)

// Get all users (requires level 2+)
router.get('/', requireAccessLevel(2), UserController.getUsers)

// Get users by access level (requires level 2+)
router.get('/by-level/:level', validateAccessLevelParam, requireAccessLevel(2), UserController.getUsersByAccessLevel)

// Get user by ID (requires level 2+)
router.get('/:id', validateUserIdParam, requireAccessLevel(2), UserController.getUserById)

// Create new user (requires level 3)
router.post('/', validateCreateUser, requireAccessLevel(3), UserController.createUser)

// Update user (requires level 3)
router.put('/:id', validateUserIdParam, validateUpdateUser, requireAccessLevel(3), UserController.updateUser)

// Update user access level (requires level 3)
router.patch('/:id/access-level', validateUserIdParam, validateAccessLevelUpdate, requireAccessLevel(3), UserController.updateUserAccessLevel)

// Toggle user active status (requires level 3)
router.patch('/:id/toggle-status', validateUserIdParam, validateToggleStatus, requireAccessLevel(3), UserController.toggleUserStatus)

// Assign areas to user (requires level 3)
router.post('/:id/assign-areas', validateUserIdParam, validateAreaAssignment, requireAccessLevel(3), UserController.assignAreasToUser)

// Delete user (requires level 3)
router.delete('/:id', validateUserIdParam, requireAccessLevel(3), UserController.deleteUser)

export default router