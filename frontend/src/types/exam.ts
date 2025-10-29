export interface CreateExamDto {
  studentName: string;
  studentId: string;
  areaId: string;
  questions: CreateExamQuestionDto[];
}

export interface CreateExamQuestionDto {
  questionText: string;
  questionType: 'THEORETICAL' | 'PRACTICAL';
  maxPoints: number;
  questionOrder: number;
}

export interface UpdateExamScoreDto {
  questionId: string;
  assignedPoints: number;
}

export interface FinalizeExamDto {
  observations?: string;
}

export interface ExamQuestion {
  id: string;
  examId: string;
  questionText: string;
  questionType: 'THEORETICAL' | 'PRACTICAL';
  maxPoints: number;
  assignedPoints?: number;
  questionOrder: number;
  createdAt: string;
}

export interface Exam {
  id: string;
  studentName: string;
  studentId: string;
  areaId: string;
  createdBy: string;
  status: 'DRAFT' | 'COMPLETED' | 'FINALIZED';
  totalScore: number;
  maxScore: number;
  observations?: string;
  createdAt: string;
  completedAt?: string;
  finalizedAt?: string;
}

export interface ExamWithDetails extends Exam {
  area: {
    id: string;
    name: string;
    description?: string;
  };
  creator: {
    id: string;
    name: string;
    email: string;
  };
  questions: ExamQuestion[];
}

export interface ExamListResponse {
  exams: ExamWithDetails[];
  total: number;
}

export interface ExamFilters {
  status?: 'DRAFT' | 'COMPLETED' | 'FINALIZED';
  areaId?: string;
  createdBy?: string;
  studentName?: string;
  studentId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ExamPermissions {
  canCreateExams: boolean;
  canUpdateExams: boolean;
  canFinalizeExams: boolean;
  canViewAllExams: boolean;
  canViewAreaExams: boolean;
}

export interface ExamStats {
  totalExams: number;
  draftExams: number;
  completedExams: number;
  finalizedExams: number;
  averageScore: number;
}

export interface ExamProgress {
  totalQuestions: number;
  answeredQuestions: number;
  totalScore: number;
  maxScore: number;
  percentage: number;
}

export interface ExamSummary {
  id: string;
  studentName: string;
  studentId: string;
  areaId: string;
  areaName: string;
  status: 'DRAFT' | 'COMPLETED' | 'FINALIZED';
  totalScore: number;
  maxScore: number;
  percentage: number;
  createdAt: string;
  completedAt?: string;
  finalizedAt?: string;
}
