import { Request, Response } from 'express'
import { ExamService } from '../services/exam.service'
import { 
  CreateExamDto, 
  UpdateExamScoreDto, 
  FinalizeExamDto, 
  ExamFilters 
} from '../types/exam'

export class ExamController {
  /**
   * Create a new exam
   * POST /api/exams
   */
  static async createExam(req: Request, res: Response): Promise<void> {
    try {
      const examData: CreateExamDto = req.body
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const exam = await ExamService.createExam(examData, userId, userAccessLevel)
      
      res.status(201).json({
        success: true,
        data: exam,
        message: 'Exam created successfully'
      })
    } catch (error) {
      console.error('Error creating exam:', error)
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create exam'
      })
    }
  }

  /**
   * Update exam score for a question
   * PUT /api/exams/:id/score
   */
  static async updateExamScore(req: Request, res: Response): Promise<void> {
    try {
      const examId = req.params.id
      const scoreData: UpdateExamScoreDto = req.body
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const exam = await ExamService.updateExamScore(examId, scoreData, userId, userAccessLevel)
      
      res.json({
        success: true,
        data: exam,
        message: 'Exam score updated successfully'
      })
    } catch (error) {
      console.error('Error updating exam score:', error)
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update exam score'
      })
    }
  }

  /**
   * Finalize exam
   * POST /api/exams/:id/finalize
   */
  static async finalizeExam(req: Request, res: Response): Promise<void> {
    try {
      const examId = req.params.id
      const finalizeData: FinalizeExamDto = req.body
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const exam = await ExamService.finalizeExam(examId, finalizeData, userId, userAccessLevel)
      
      res.json({
        success: true,
        data: exam,
        message: 'Exam finalized successfully'
      })
    } catch (error) {
      console.error('Error finalizing exam:', error)
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to finalize exam'
      })
    }
  }

  /**
   * Get exam by ID
   * GET /api/exams/:id
   */
  static async getExamById(req: Request, res: Response): Promise<void> {
    try {
      const examId = req.params.id
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const exam = await ExamService.getExamById(examId)
      
      if (!exam) {
        res.status(404).json({
          success: false,
          error: 'Exam not found'
        })
        return
      }

      // Check permissions
      let hasAccess = false

      if (userAccessLevel >= 3) {
        // Level 3 can access any exam
        hasAccess = true
      } else if (userAccessLevel === 2) {
        // Level 2 can access exams in their assigned areas
        const userAreas = await ExamService.getExams({ areaId: exam.area.id }, userId, userAccessLevel)
        hasAccess = userAreas.total > 0
      } else if (userAccessLevel === 1) {
        // Level 1 can only access their own exams
        hasAccess = exam.creator.id === userId
      }

      if (!hasAccess) {
        res.status(403).json({
          success: false,
          error: 'Insufficient permissions to access this exam'
        })
        return
      }

      res.json({
        success: true,
        data: exam
      })
    } catch (error) {
      console.error('Error getting exam:', error)
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exam'
      })
    }
  }

  /**
   * Get exams with filtering
   * GET /api/exams
   */
  static async getExams(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      // Parse filters from query parameters
      const filters: ExamFilters = {}
      
      if (req.query.status) {
        filters.status = req.query.status as any
      }
      
      if (req.query.areaId) {
        filters.areaId = req.query.areaId as string
      }
      
      if (req.query.createdBy) {
        filters.createdBy = req.query.createdBy as string
      }
      
      if (req.query.studentName) {
        filters.studentName = req.query.studentName as string
      }
      
      if (req.query.dateFrom) {
        filters.dateFrom = new Date(req.query.dateFrom as string)
      }
      
      if (req.query.dateTo) {
        filters.dateTo = new Date(req.query.dateTo as string)
      }

      const exams = await ExamService.getExams(filters, userId, userAccessLevel)
      
      res.json({
        success: true,
        data: exams
      })
    } catch (error) {
      console.error('Error getting exams:', error)
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exams'
      })
    }
  }

  /**
   * Get exams by creator
   * GET /api/exams/creator/:creatorId
   */
  static async getExamsByCreator(req: Request, res: Response): Promise<void> {
    try {
      const creatorId = req.params.creatorId
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const exams = await ExamService.getExamsByCreator(creatorId, userId, userAccessLevel)
      
      res.json({
        success: true,
        data: exams
      })
    } catch (error) {
      console.error('Error getting exams by creator:', error)
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exams by creator'
      })
    }
  }

  /**
   * Get exams by area
   * GET /api/exams/area/:areaId
   */
  static async getExamsByArea(req: Request, res: Response): Promise<void> {
    try {
      const areaId = req.params.areaId
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const exams = await ExamService.getExamsByArea(areaId, userId, userAccessLevel)
      
      res.json({
        success: true,
        data: exams
      })
    } catch (error) {
      console.error('Error getting exams by area:', error)
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exams by area'
      })
    }
  }

  /**
   * Get exam progress
   * GET /api/exams/:id/progress
   */
  static async getExamProgress(req: Request, res: Response): Promise<void> {
    try {
      const examId = req.params.id
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      // First check if user has access to this exam
      const exam = await ExamService.getExamById(examId)
      if (!exam) {
        res.status(404).json({
          success: false,
          error: 'Exam not found'
        })
        return
      }

      // Check permissions (same logic as getExamById)
      let hasAccess = false

      if (userAccessLevel >= 3) {
        hasAccess = true
      } else if (userAccessLevel === 2) {
        const userAreas = await ExamService.getExams({ areaId: exam.area.id }, userId, userAccessLevel)
        hasAccess = userAreas.total > 0
      } else if (userAccessLevel === 1) {
        hasAccess = exam.creator.id === userId
      }

      if (!hasAccess) {
        res.status(403).json({
          success: false,
          error: 'Insufficient permissions to access this exam'
        })
        return
      }

      const progress = await ExamService.getExamProgress(examId)
      
      res.json({
        success: true,
        data: progress
      })
    } catch (error) {
      console.error('Error getting exam progress:', error)
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exam progress'
      })
    }
  }

  /**
   * Get exam statistics
   * GET /api/exams/stats
   */
  static async getExamStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel
      const areaId = req.query.areaId as string | undefined

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const stats = await ExamService.getExamStats(userId, userAccessLevel, areaId)
      
      res.json({
        success: true,
        data: stats
      })
    } catch (error) {
      console.error('Error getting exam stats:', error)
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exam statistics'
      })
    }
  }

  /**
   * Get exam summaries
   * GET /api/exams/summaries
   */
  static async getExamSummaries(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      // Parse filters from query parameters (same as getExams)
      const filters: ExamFilters = {}
      
      if (req.query.status) {
        filters.status = req.query.status as any
      }
      
      if (req.query.areaId) {
        filters.areaId = req.query.areaId as string
      }
      
      if (req.query.createdBy) {
        filters.createdBy = req.query.createdBy as string
      }
      
      if (req.query.studentName) {
        filters.studentName = req.query.studentName as string
      }
      
      if (req.query.dateFrom) {
        filters.dateFrom = new Date(req.query.dateFrom as string)
      }
      
      if (req.query.dateTo) {
        filters.dateTo = new Date(req.query.dateTo as string)
      }

      const summaries = await ExamService.getExamSummaries(filters, userId, userAccessLevel)
      
      res.json({
        success: true,
        data: summaries
      })
    } catch (error) {
      console.error('Error getting exam summaries:', error)
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exam summaries'
      })
    }
  }

  /**
   * Delete exam
   * DELETE /api/exams/:id
   */
  static async deleteExam(req: Request, res: Response): Promise<void> {
    try {
      const examId = req.params.id
      const userId = req.user?.id
      const userAccessLevel = req.user?.accessLevel

      if (!userId || !userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      await ExamService.deleteExam(examId, userId, userAccessLevel)
      
      res.json({
        success: true,
        message: 'Exam deleted successfully'
      })
    } catch (error) {
      console.error('Error deleting exam:', error)
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete exam'
      })
    }
  }

  /**
   * Get exam permissions
   * GET /api/exams/permissions
   */
  static async getExamPermissions(req: Request, res: Response): Promise<void> {
    try {
      const userAccessLevel = req.user?.accessLevel

      if (!userAccessLevel) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }

      const permissions = ExamService.getExamPermissions(userAccessLevel)
      
      res.json({
        success: true,
        data: permissions
      })
    } catch (error) {
      console.error('Error getting exam permissions:', error)
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get exam permissions'
      })
    }
  }
}