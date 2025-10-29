import { BeautyArea, Exam } from '@prisma/client'

export interface CreateAreaDto {
  name: string
  description?: string
}

export interface UpdateAreaDto {
  name?: string
  description?: string
  isActive?: boolean
}

export interface AreaWithExams extends BeautyArea {
  exams: Exam[]
}

export interface AreaListResponse {
  areas: BeautyArea[]
  total: number
}

export interface AreaFilters {
  isActive?: boolean
  search?: string
}

export interface AreaPermissions {
  canCreateAreas: boolean
  canUpdateAreas: boolean
  canDeleteAreas: boolean
  canViewAllAreas: boolean
}

export interface AreaStats {
  totalExams: number
  completedExams: number
  draftExams: number
  finalizedExams: number
}

export interface AreaWithStats extends BeautyArea {
  stats: AreaStats
}