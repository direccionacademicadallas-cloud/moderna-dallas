import { Router } from 'express'
import { AreaController } from '../controllers/area.controller'
import { authenticateToken, requireAccessLevel } from '../middleware/auth.middleware'
import {
  validateCreateArea,
  validateUpdateArea,
  validateAreaIdParam,
  validateUserIdParamForAreas,
  validateToggleStatus
} from '../middleware/validation.middleware'

const router = Router()

// Apply authentication middleware to all routes
router.use(authenticateToken)

/**
 * Beauty area management routes
 */

// Get current user area permissions
router.get('/permissions', AreaController.getAreaPermissions)

// Get active areas only (accessible to all authenticated users)
router.get('/active', AreaController.getActiveAreas)

// Get areas with statistics (requires level 2+)
router.get('/with-stats', requireAccessLevel(2), AreaController.getAreasWithStats)

// Get all areas with filtering (access controlled by service)
router.get('/', AreaController.getAreas)

// Get areas by user (access controlled by service)
router.get('/user/:userId', validateUserIdParamForAreas, AreaController.getAreasByUser)

// Get area by ID (requires level 1+)
router.get('/:id', validateAreaIdParam, requireAccessLevel(1), AreaController.getAreaById)

// Get area statistics (requires level 2+)
router.get('/:id/stats', validateAreaIdParam, requireAccessLevel(2), AreaController.getAreaStats)

// Create new area (requires level 3)
router.post('/', validateCreateArea, requireAccessLevel(3), AreaController.createArea)

// Update area (requires level 3)
router.put('/:id', validateAreaIdParam, validateUpdateArea, requireAccessLevel(3), AreaController.updateArea)

// Toggle area active status (requires level 3)
router.patch('/:id/toggle-status', validateAreaIdParam, validateToggleStatus, requireAccessLevel(3), AreaController.toggleAreaStatus)

// Delete area (requires level 3)
router.delete('/:id', validateAreaIdParam, requireAccessLevel(3), AreaController.deleteArea)

export default router