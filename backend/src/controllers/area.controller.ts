import { Request, Response } from 'express'
import { AreaService } from '../services/area.service'
import { 
  CreateAreaDto, 
  UpdateAreaDto, 
  AreaFilters 
} from '../types/area'

export class AreaController {
  /**
   * Create a new beauty area
   * POST /api/areas
   */
  static async createArea(req: Request, res: Response): Promise<void> {
    try {
      const areaData: CreateAreaDto = req.body
      const creatorAccessLevel = req.user?.accessLevel || 0

      // Validate required fields
      if (!areaData.name || areaData.name.trim().length === 0) {
        res.status(400).json({
          error: 'Area name is required'
        })
        return
      }

      const area = await AreaService.createArea(areaData, creatorAccessLevel)

      res.status(201).json({
        message: 'Beauty area created successfully',
        area
      })
    } catch (error) {
      console.error('Error creating area:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to create area'
      })
    }
  }

  /**
   * Get all areas with optional filtering
   * GET /api/areas
   */
  static async getAreas(req: Request, res: Response): Promise<void> {
    try {
      const requesterAccessLevel = req.user?.accessLevel || 0
      const requesterId = req.user?.id

      const filters: AreaFilters = {
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        search: req.query.search as string
      }

      const result = await AreaService.getAreas(filters, requesterAccessLevel, requesterId)

      res.json(result)
    } catch (error) {
      console.error('Error fetching areas:', error)
      res.status(403).json({
        error: error instanceof Error ? error.message : 'Failed to fetch areas'
      })
    }
  }

  /**
   * Get areas with statistics
   * GET /api/areas/with-stats
   */
  static async getAreasWithStats(req: Request, res: Response): Promise<void> {
    try {
      const requesterAccessLevel = req.user?.accessLevel || 0
      const requesterId = req.user?.id

      // Basic permission check
      if (requesterAccessLevel < 2) {
        res.status(403).json({
          error: 'Insufficient permissions'
        })
        return
      }

      const areas = await AreaService.getAreasWithStats(requesterAccessLevel, requesterId)

      res.json({ areas })
    } catch (error) {
      console.error('Error fetching areas with stats:', error)
      res.status(403).json({
        error: error instanceof Error ? error.message : 'Failed to fetch areas with statistics'
      })
    }
  }

  /**
   * Get active areas only
   * GET /api/areas/active
   */
  static async getActiveAreas(req: Request, res: Response): Promise<void> {
    try {
      const result = await AreaService.getActiveAreas()

      res.json(result)
    } catch (error) {
      console.error('Error fetching active areas:', error)
      res.status(500).json({
        error: 'Failed to fetch active areas'
      })
    }
  }

  /**
   * Get area by ID
   * GET /api/areas/:id
   */
  static async getAreaById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const requesterAccessLevel = req.user?.accessLevel || 0

      // Basic permission check
      if (requesterAccessLevel < 1) {
        res.status(403).json({
          error: 'Insufficient permissions'
        })
        return
      }

      const area = await AreaService.getAreaById(id)

      if (!area) {
        res.status(404).json({
          error: 'Area not found'
        })
        return
      }

      res.json({ area })
    } catch (error) {
      console.error('Error fetching area:', error)
      res.status(500).json({
        error: 'Failed to fetch area'
      })
    }
  }

  /**
   * Get areas by user
   * GET /api/areas/user/:userId
   */
  static async getAreasByUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params
      const requesterAccessLevel = req.user?.accessLevel || 0
      const requesterId = req.user?.id

      const result = await AreaService.getAreasByUser(userId, requesterAccessLevel, requesterId)

      res.json(result)
    } catch (error) {
      console.error('Error fetching user areas:', error)
      res.status(403).json({
        error: error instanceof Error ? error.message : 'Failed to fetch user areas'
      })
    }
  }

  /**
   * Get area statistics
   * GET /api/areas/:id/stats
   */
  static async getAreaStats(req: Request, res: Response): Promise<void> {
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

      const stats = await AreaService.getAreaStats(id)

      res.json({ stats })
    } catch (error) {
      console.error('Error fetching area stats:', error)
      res.status(500).json({
        error: 'Failed to fetch area statistics'
      })
    }
  }

  /**
   * Update area
   * PUT /api/areas/:id
   */
  static async updateArea(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const updateData: UpdateAreaDto = req.body
      const updaterAccessLevel = req.user?.accessLevel || 0

      const area = await AreaService.updateArea(id, updateData, updaterAccessLevel)

      res.json({
        message: 'Area updated successfully',
        area
      })
    } catch (error) {
      console.error('Error updating area:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update area'
      })
    }
  }

  /**
   * Delete area
   * DELETE /api/areas/:id
   */
  static async deleteArea(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params
      const deleterAccessLevel = req.user?.accessLevel || 0

      await AreaService.deleteArea(id, deleterAccessLevel)

      res.json({
        message: 'Area deleted successfully'
      })
    } catch (error) {
      console.error('Error deleting area:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to delete area'
      })
    }
  }

  /**
   * Toggle area active status
   * PATCH /api/areas/:id/toggle-status
   */
  static async toggleAreaStatus(req: Request, res: Response): Promise<void> {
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

      const area = await AreaService.toggleAreaStatus(id, isActive, updaterAccessLevel)

      res.json({
        message: `Area ${isActive ? 'activated' : 'deactivated'} successfully`,
        area
      })
    } catch (error) {
      console.error('Error toggling area status:', error)
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update area status'
      })
    }
  }

  /**
   * Get current user area permissions
   * GET /api/areas/permissions
   */
  static async getAreaPermissions(req: Request, res: Response): Promise<void> {
    try {
      const accessLevel = req.user?.accessLevel || 0
      const permissions = AreaService.getAreaPermissions(accessLevel)

      res.json({ permissions })
    } catch (error) {
      console.error('Error fetching area permissions:', error)
      res.status(500).json({
        error: 'Failed to fetch permissions'
      })
    }
  }
}