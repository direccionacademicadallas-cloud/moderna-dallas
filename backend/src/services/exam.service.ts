import { PrismaClient, ExamStatus, QuestionType } from '@prisma/client'
import { 
  CreateExamDto, 
  UpdateExamScoreDto, 
  FinalizeExamDto,
  ExamWithDetails, 
  ExamListResponse, 
  ExamFilters,
  ExamPermissions,
  ExamStats,
  ExamProgress,
  ExamSummary
} from '../types/exam'

const prisma = new PrismaClient()

export class ExamService {
  /**
   * Create a new exam
   * Requires access level 1 or higher
   */
  static async createExam(
    examData: CreateExamDto, 
    creatorId: string, 
    creatorAccessLevel: number
  ): Promise<ExamWithDetails> {
    // Validate permissions - Level 1 users can create exams
    if (creatorAccessLevel < 1) {
      throw new Error('Insufficient permissions. Only authenticated users can create exams.')
    }

    // Validate required fields
    if (!examData.studentName || examData.studentName.trim().length === 0) {
      throw new Error('Student name is required.')
    }

    if (!examData.studentId || examData.studentId.trim().length === 0) {
      throw new Error('Student ID is required.')
    }

    if (!examData.questions || examData.questions.length === 0) {
      throw new Error('At least one question is required.')
    }

    // Validate area exists and is active
    const area = await prisma.beautyArea.findUnique({
      where: { id: examData.areaId }
    })

    if (!area) {
      throw new Error('Beauty area not found.')
    }

    if (!area.isActive) {
      throw new Error('Cannot create exam for inactive area.')
    }

    // For level 2 users, validate they have access to this area
    if (creatorAccessLevel === 2) {
      const hasAreaAccess = await prisma.userAreaAssignment.findFirst({
        where: {
          userId: creatorId,
          areaId: examData.areaId
        }
      })

      if (!hasAreaAccess) {
        throw new Error('Insufficient permissions. You can only create exams for your assigned areas.')
      }
    }

    // Calculate max score
    const maxScore = examData.questions.reduce((sum, question) => sum + question.maxPoints, 0)

    // Create exam with questions in a transaction
    const exam = await prisma.$transaction(async (tx) => {
      const newExam = await tx.exam.create({
        data: {
          studentName: examData.studentName.trim(),
          studentId: examData.studentId.trim(),
          areaId: examData.areaId,
          createdBy: creatorId,
          status: ExamStatus.DRAFT,
          maxScore: maxScore,
          totalScore: 0
        }
      })

      // Create questions
      await tx.examQuestion.createMany({
        data: examData.questions.map(question => ({
          examId: newExam.id,
          questionText: question.questionText.trim(),
          questionType: question.questionType,
          maxPoints: question.maxPoints,
          questionOrder: question.questionOrder
        }))
      })

      return newExam
    })

    // Return exam with full details
    return await this.getExamById(exam.id) as ExamWithDetails
  }

  /**
   * Update exam score for a specific question
   * Only the creator can update scores unless user is level 2+ with area access
   */
  static async updateExamScore(
    examId: string,
    scoreData: UpdateExamScoreDto,
    updaterId: string,
    updaterAccessLevel: number
  ): Promise<ExamWithDetails> {
    // Get exam with details
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: true,
        area: true
      }
    })

    if (!exam) {
      throw new Error('Exam not found.')
    }

    // Check if exam is finalized
    if (exam.status === ExamStatus.FINALIZED) {
      throw new Error('Cannot update scores for finalized exams.')
    }

    // Validate permissions
    const canUpdate = await this.canUserUpdateExam(examId, updaterId, updaterAccessLevel)
    if (!canUpdate) {
      throw new Error('Insufficient permissions. You can only update your own exams or exams in your assigned areas.')
    }

    // Find the question
    const question = exam.questions.find(q => q.id === scoreData.questionId)
    if (!question) {
      throw new Error('Question not found in this exam.')
    }

    // Validate score
    if (scoreData.assignedPoints < 0 || scoreData.assignedPoints > question.maxPoints) {
      throw new Error(`Score must be between 0 and ${question.maxPoints}.`)
    }

    // Update question score
    await prisma.examQuestion.update({
      where: { id: scoreData.questionId },
      data: { assignedPoints: scoreData.assignedPoints }
    })

    // Recalculate total score
    const updatedExam = await this.recalculateExamScore(examId)

    return updatedExam
  }

  /**
   * Finalize exam - marks it as completed and restricts further editing
   * Only the creator can finalize unless user is level 2+ with area access
   */
  static async finalizeExam(
    examId: string,
    finalizeData: FinalizeExamDto,
    finalizerId: string,
    finalizerAccessLevel: number
  ): Promise<ExamWithDetails> {
    // Get exam
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    })

    if (!exam) {
      throw new Error('Exam not found.')
    }

    // Check if already finalized
    if (exam.status === ExamStatus.FINALIZED) {
      throw new Error('Exam is already finalized.')
    }

    // Validate permissions
    const canFinalize = await this.canUserUpdateExam(examId, finalizerId, finalizerAccessLevel)
    if (!canFinalize) {
      throw new Error('Insufficient permissions. You can only finalize your own exams or exams in your assigned areas.')
    }

    // Check if all questions have scores
    const unansweredQuestions = exam.questions.filter(q => q.assignedPoints === null)
    if (unansweredQuestions.length > 0) {
      throw new Error('Cannot finalize exam. All questions must have assigned scores.')
    }

    // Update exam status
    const finalizedExam = await prisma.exam.update({
      where: { id: examId },
      data: {
        status: ExamStatus.FINALIZED,
        observations: finalizeData.observations?.trim() || null,
        completedAt: new Date(),
        finalizedAt: new Date()
      },
      include: {
        area: true,
        creator: true,
        questions: true
      }
    })

    return finalizedExam as ExamWithDetails
  }

  /**
   * Get exam by ID with full details
   */
  static async getExamById(examId: string): Promise<ExamWithDetails | null> {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      }
    })

    return exam as ExamWithDetails | null
  }

  /**
   * Get exams with filtering and access control
   */
  static async getExams(
    filters: ExamFilters = {},
    requesterId: string,
    requesterAccessLevel: number
  ): Promise<ExamListResponse> {
    let whereClause: any = {}

    // Apply filters
    if (filters.status) {
      whereClause.status = filters.status
    }

    if (filters.areaId) {
      whereClause.areaId = filters.areaId
    }

    if (filters.createdBy) {
      whereClause.createdBy = filters.createdBy
    }

    if (filters.studentName) {
      whereClause.studentName = {
        contains: filters.studentName,
        mode: 'insensitive'
      }
    }

    if (filters.dateFrom || filters.dateTo) {
      whereClause.createdAt = {}
      if (filters.dateFrom) {
        whereClause.createdAt.gte = filters.dateFrom
      }
      if (filters.dateTo) {
        whereClause.createdAt.lte = filters.dateTo
      }
    }

    // Apply access control
    if (requesterAccessLevel === 1) {
      // Level 1: Only their own exams
      whereClause.createdBy = requesterId
    } else if (requesterAccessLevel === 2) {
      // Level 2: Exams in their assigned areas
      const userAreas = await prisma.userAreaAssignment.findMany({
        where: { userId: requesterId },
        select: { areaId: true }
      })

      const areaIds = userAreas.map(assignment => assignment.areaId)
      whereClause.areaId = { in: areaIds }
    }
    // Level 3: All exams (no additional restrictions)

    const exams = await prisma.exam.findMany({
      where: whereClause,
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      },
      orderBy: [
        { createdAt: 'desc' }
      ]
    })

    return {
      exams: exams as ExamWithDetails[],
      total: exams.length
    }
  }

  /**
   * Get exams by creator
   */
  static async getExamsByCreator(
    creatorId: string,
    requesterId: string,
    requesterAccessLevel: number
  ): Promise<ExamListResponse> {
    // Validate permissions - users can only get their own exams unless they're level 2+
    if (requesterAccessLevel < 2 && creatorId !== requesterId) {
      throw new Error('Insufficient permissions. You can only access your own exams.')
    }

    // For level 2, validate they have access to the creator's areas
    if (requesterAccessLevel === 2 && creatorId !== requesterId) {
      const requesterAreas = await prisma.userAreaAssignment.findMany({
        where: { userId: requesterId },
        select: { areaId: true }
      })

      const creatorExamsInAreas = await prisma.exam.findMany({
        where: {
          createdBy: creatorId,
          areaId: { in: requesterAreas.map(a => a.areaId) }
        }
      })

      if (creatorExamsInAreas.length === 0) {
        throw new Error('Insufficient permissions. No exams found in your assigned areas.')
      }
    }

    return await this.getExams({ createdBy: creatorId }, requesterId, requesterAccessLevel)
  }

  /**
   * Get exams by area
   */
  static async getExamsByArea(
    areaId: string,
    requesterId: string,
    requesterAccessLevel: number
  ): Promise<ExamListResponse> {
    // Validate area exists
    const area = await prisma.beautyArea.findUnique({
      where: { id: areaId }
    })

    if (!area) {
      throw new Error('Area not found.')
    }

    // Validate permissions
    if (requesterAccessLevel === 1) {
      throw new Error('Insufficient permissions. Level 1 users cannot access area-wide exam lists.')
    }

    if (requesterAccessLevel === 2) {
      // Check if user has access to this area
      const hasAccess = await prisma.userAreaAssignment.findFirst({
        where: {
          userId: requesterId,
          areaId: areaId
        }
      })

      if (!hasAccess) {
        throw new Error('Insufficient permissions. You can only access exams from your assigned areas.')
      }
    }

    return await this.getExams({ areaId }, requesterId, requesterAccessLevel)
  }

  /**
   * Get exam progress (for real-time score calculation)
   */
  static async getExamProgress(examId: string): Promise<ExamProgress> {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    })

    if (!exam) {
      throw new Error('Exam not found.')
    }

    const totalQuestions = exam.questions.length
    const answeredQuestions = exam.questions.filter(q => q.assignedPoints !== null).length
    const totalScore = exam.totalScore.toNumber()
    const maxScore = exam.maxScore.toNumber()
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0

    return {
      totalQuestions,
      answeredQuestions,
      totalScore,
      maxScore,
      percentage: Math.round(percentage * 100) / 100 // Round to 2 decimal places
    }
  }

  /**
   * Get exam statistics
   */
  static async getExamStats(
    requesterId: string,
    requesterAccessLevel: number,
    areaId?: string
  ): Promise<ExamStats> {
    let whereClause: any = {}

    // Apply area filter if provided
    if (areaId) {
      whereClause.areaId = areaId
    }

    // Apply access control
    if (requesterAccessLevel === 1) {
      whereClause.createdBy = requesterId
    } else if (requesterAccessLevel === 2) {
      const userAreas = await prisma.userAreaAssignment.findMany({
        where: { userId: requesterId },
        select: { areaId: true }
      })

      const areaIds = userAreas.map(assignment => assignment.areaId)
      whereClause.areaId = { in: areaIds }
    }

    // Get status counts
    const statusStats = await prisma.exam.groupBy({
      by: ['status'],
      where: whereClause,
      _count: { status: true }
    })

    // Get average score for completed/finalized exams
    const scoreStats = await prisma.exam.aggregate({
      where: {
        ...whereClause,
        status: { in: [ExamStatus.COMPLETED, ExamStatus.FINALIZED] },
        maxScore: { gt: 0 }
      },
      _avg: {
        totalScore: true
      }
    })

    const result: ExamStats = {
      totalExams: 0,
      draftExams: 0,
      completedExams: 0,
      finalizedExams: 0,
      averageScore: scoreStats._avg.totalScore?.toNumber() || 0
    }

    statusStats.forEach(stat => {
      result.totalExams += stat._count.status
      switch (stat.status) {
        case ExamStatus.DRAFT:
          result.draftExams = stat._count.status
          break
        case ExamStatus.COMPLETED:
          result.completedExams = stat._count.status
          break
        case ExamStatus.FINALIZED:
          result.finalizedExams = stat._count.status
          break
      }
    })

    return result
  }

  /**
   * Get exam summaries (lightweight exam info for lists)
   */
  static async getExamSummaries(
    filters: ExamFilters = {},
    requesterId: string,
    requesterAccessLevel: number
  ): Promise<ExamSummary[]> {
    const examsResponse = await this.getExams(filters, requesterId, requesterAccessLevel)
    
    return examsResponse.exams.map(exam => ({
      id: exam.id,
      studentName: exam.studentName,
      studentId: exam.studentId,
      areaName: exam.area.name,
      status: exam.status,
      totalScore: exam.totalScore.toNumber(),
      maxScore: exam.maxScore.toNumber(),
      percentage: exam.maxScore.toNumber() > 0 
        ? Math.round((exam.totalScore.toNumber() / exam.maxScore.toNumber()) * 10000) / 100 
        : 0,
      createdAt: exam.createdAt,
      completedAt: exam.completedAt,
      finalizedAt: exam.finalizedAt
    }))
  }

  /**
   * Get exam permissions based on access level
   */
  static getExamPermissions(accessLevel: number): ExamPermissions {
    return {
      canCreateExams: accessLevel >= 1,
      canUpdateExams: accessLevel >= 1,
      canFinalizeExams: accessLevel >= 1,
      canViewAllExams: accessLevel >= 3,
      canViewAreaExams: accessLevel >= 2
    }
  }

  /**
   * Delete exam (only drafts can be deleted)
   */
  static async deleteExam(
    examId: string,
    deleterId: string,
    deleterAccessLevel: number
  ): Promise<void> {
    const exam = await prisma.exam.findUnique({
      where: { id: examId }
    })

    if (!exam) {
      throw new Error('Exam not found.')
    }

    // Only drafts can be deleted
    if (exam.status !== ExamStatus.DRAFT) {
      throw new Error('Only draft exams can be deleted.')
    }

    // Validate permissions
    const canUpdate = await this.canUserUpdateExam(examId, deleterId, deleterAccessLevel)
    if (!canUpdate) {
      throw new Error('Insufficient permissions. You can only delete your own exams or exams in your assigned areas.')
    }

    // Delete exam (questions will be deleted automatically due to cascade)
    await prisma.exam.delete({
      where: { id: examId }
    })
  }

  /**
   * Private helper: Check if user can update exam
   */
  private static async canUserUpdateExam(
    examId: string,
    userId: string,
    userAccessLevel: number
  ): Promise<boolean> {
    const exam = await prisma.exam.findUnique({
      where: { id: examId }
    })

    if (!exam) {
      return false
    }

    // Level 3 can update any exam
    if (userAccessLevel >= 3) {
      return true
    }

    // Level 1 can only update their own exams
    if (userAccessLevel === 1) {
      return exam.createdBy === userId
    }

    // Level 2 can update exams in their assigned areas
    if (userAccessLevel === 2) {
      // Check if it's their own exam
      if (exam.createdBy === userId) {
        return true
      }

      // Check if they have access to the exam's area
      const hasAreaAccess = await prisma.userAreaAssignment.findFirst({
        where: {
          userId: userId,
          areaId: exam.areaId
        }
      })

      return !!hasAreaAccess
    }

    return false
  }

  /**
   * Private helper: Recalculate exam total score
   */
  private static async recalculateExamScore(examId: string): Promise<ExamWithDetails> {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    })

    if (!exam) {
      throw new Error('Exam not found.')
    }

    // Calculate total score from assigned points
    const totalScore = exam.questions.reduce((sum, question) => {
      return sum + (question.assignedPoints?.toNumber() || 0)
    }, 0)

    // Update exam with new total score and status
    const allQuestionsAnswered = exam.questions.every(q => q.assignedPoints !== null)
    const newStatus = allQuestionsAnswered && exam.status === ExamStatus.DRAFT 
      ? ExamStatus.COMPLETED 
      : exam.status

    const updatedExam = await prisma.exam.update({
      where: { id: examId },
      data: {
        totalScore: totalScore,
        status: newStatus,
        completedAt: newStatus === ExamStatus.COMPLETED && !exam.completedAt ? new Date() : exam.completedAt
      },
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      }
    })

    return updatedExam as ExamWithDetails
  }
}