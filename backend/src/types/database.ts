import { User, BeautyArea, UserAreaAssignment, Exam, ExamQuestion, ExamStatus, QuestionType } from '@prisma/client';

// Export Prisma types for use throughout the application
export {
  User,
  BeautyArea,
  UserAreaAssignment,
  Exam,
  ExamQuestion,
  ExamStatus,
  QuestionType
};

// Extended types with relations
export type UserWithAssignments = User & {
  areaAssignments: (UserAreaAssignment & {
    area: BeautyArea;
  })[];
};

export type ExamWithDetails = Exam & {
  area: BeautyArea;
  creator: User;
  questions: ExamQuestion[];
};

export type BeautyAreaWithStats = BeautyArea & {
  _count: {
    exams: number;
    userAssignments: number;
  };
};

// DTOs for API requests
export interface CreateUserDto {
  email: string;
  name: string;
  googleId: string;
  accessLevel: 1 | 2 | 3;
}

export interface UpdateUserDto {
  name?: string;
  accessLevel?: 1 | 2 | 3;
  isActive?: boolean;
}

export interface CreateBeautyAreaDto {
  name: string;
  description?: string;
}

export interface UpdateBeautyAreaDto {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateExamDto {
  studentName: string;
  studentId: string;
  areaId: string;
  questions: CreateExamQuestionDto[];
}

export interface CreateExamQuestionDto {
  questionText: string;
  questionType: QuestionType;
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

// Database query options
export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface ExamFilters {
  areaId?: string;
  createdBy?: string;
  status?: ExamStatus;
  studentName?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface UserFilters {
  accessLevel?: 1 | 2 | 3;
  isActive?: boolean;
  areaId?: string;
}