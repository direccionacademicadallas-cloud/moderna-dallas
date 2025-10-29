// Define enums manually since SQLite doesn't support them
export enum ExamStatus {
  DRAFT = 'DRAFT',
  COMPLETED = 'COMPLETED',
  FINALIZED = 'FINALIZED'
}

export enum QuestionType {
  THEORETICAL = 'THEORETICAL',
  PRACTICAL = 'PRACTICAL'
}

// Base types that match our Prisma schema
export interface User {
  id: string
  email: string
  name: string
  googleId: string
  accessLevel: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface BeautyArea {
  id: string
  name: string
  description?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Exam {
  id: string
  studentName: string
  studentId: string
  areaId: string
  createdBy: string
  status: string // Will contain ExamStatus values
  totalScore: number
  maxScore: number
  observations?: string
  createdAt: Date
  completedAt?: Date
  finalizedAt?: Date
}

export interface ExamQuestion {
  id: string
  examId: string
  questionText: string
  questionType: string // Will contain QuestionType values
  maxPoints: number
  assignedPoints?: number
  questionOrder: number
  createdAt: Date
}

// DTOs for API operations
export interface CreateExamDto {
  studentName: string
  studentId: string
  areaId: string
  questions: CreateExamQuestionDto[]
}

export interface CreateExamQuestionDto {
  questionText: string
  questionType: QuestionType
  maxPoints: number
  questionOrder: number
}

export interface UpdateExamScoreDto {
  questionId: string
  assignedPoints: number
}

export interface FinalizeExamDto {
  observations?: string
}

// Extended interfaces for API responses
export interface ExamWithDetails extends Exam {
  area: BeautyArea
  creator: User
  questions: ExamQuestion[]
}

export interface ExamListResponse {
  exams: ExamWithDetails[]
  total: number
}

export interface ExamFilters {
  status?: ExamStatus
  areaId?: string
  createdBy?: string
  studentName?: string
  dateFrom?: Date
  dateTo?: Date
}

export interface ExamPermissions {
  canCreateExams: boolean
  canUpdateExams: boolean
  canFinalizeExams: boolean
  canViewAllExams: boolean
  canViewAreaExams: boolean
}

export interface ExamStats {
  totalExams: number
  draftExams: number
  completedExams: number
  finalizedExams: number
  averageScore: number
}

export interface ExamProgress {
  totalQuestions: number
  answeredQuestions: number
  totalScore: number
  maxScore: number
  percentage: number
}

export interface ExamSummary {
  id: string
  studentName: string
  studentId: string
  areaName: string
  status: ExamStatus
  totalScore: number
  maxScore: number
  percentage: number
  createdAt: Date
  completedAt?: Date
  finalizedAt?: Date
}

// Type guards for runtime validation
export function isValidExamStatus(status: string): status is ExamStatus {
  return Object.values(ExamStatus).includes(status as ExamStatus)
}

export function isValidQuestionType(type: string): type is QuestionType {
  return Object.values(QuestionType).includes(type as QuestionType)
}