import { boolean } from "zod"

import { number } from "zod"

import { string } from "zod"

import { string } from "zod"

import { string } from "zod"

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

// Define base types manually (will be replaced by Prisma after generation)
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
  status: string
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
  questionType: string
  maxPoints: number
  assignedPoints?: number
  questionOrder: number
  createdAt: Date
}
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
  status: string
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
  questionType: string
  maxPoints: number
  assignedPoints?: number
  questionOrder: number
  createdAt: Date
}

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