import { Router } from 'express'
import { ExamController } from '../controllers/exam.controller'
import { authenticateToken } from '../middleware/auth.middleware'
import { validateExamCreation, validateExamScoreUpdate, validateExamFinalization } from '../middleware/validation.middleware'

const router = Router()

// Apply authentication middleware to all routes
router.use(authenticateToken)

// Exam CRUD operations
router.post('/', validateExamCreation, ExamController.createExam)
router.get('/', ExamController.getExams)
router.get('/summaries', ExamController.getExamSummaries)
router.get('/stats', ExamController.getExamStats)
router.get('/permissions', ExamController.getExamPermissions)

// Specific exam operations
router.get('/:id', ExamController.getExamById)
router.put('/:id/score', validateExamScoreUpdate, ExamController.updateExamScore)
router.post('/:id/finalize', validateExamFinalization, ExamController.finalizeExam)
router.get('/:id/progress', ExamController.getExamProgress)
router.delete('/:id', ExamController.deleteExam)

// Exams by creator and area
router.get('/creator/:creatorId', ExamController.getExamsByCreator)
router.get('/area/:areaId', ExamController.getExamsByArea)

export default router