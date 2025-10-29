import { prisma } from '../config/database';
import { 
  CreateUserDto, 
  UpdateUserDto, 
  CreateBeautyAreaDto, 
  UpdateBeautyAreaDto,
  CreateExamDto,
  UpdateExamScoreDto,
  FinalizeExamDto,
  ExamFilters,
  UserFilters,
  PaginationOptions
} from '../types/database';
import { ExamStatus, QuestionType } from '@prisma/client';

export class DatabaseService {
  // User operations
  static async createUser(data: CreateUserDto) {
    return prisma.user.create({
      data,
      include: {
        areaAssignments: {
          include: {
            area: true
          }
        }
      }
    });
  }

  static async getUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        areaAssignments: {
          include: {
            area: true
          }
        }
      }
    });
  }

  static async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: {
        areaAssignments: {
          include: {
            area: true
          }
        }
      }
    });
  }

  static async getUserByGoogleId(googleId: string) {
    return prisma.user.findUnique({
      where: { googleId },
      include: {
        areaAssignments: {
          include: {
            area: true
          }
        }
      }
    });
  }

  static async updateUser(id: string, data: UpdateUserDto) {
    return prisma.user.update({
      where: { id },
      data,
      include: {
        areaAssignments: {
          include: {
            area: true
          }
        }
      }
    });
  }

  static async deleteUser(id: string) {
    return prisma.user.delete({
      where: { id }
    });
  }

  static async getUsers(filters?: UserFilters, pagination?: PaginationOptions) {
    const where: any = {};
    
    if (filters?.accessLevel) where.accessLevel = filters.accessLevel;
    if (filters?.isActive !== undefined) where.isActive = filters.isActive;
    if (filters?.areaId) {
      where.areaAssignments = {
        some: {
          areaId: filters.areaId
        }
      };
    }

    const skip = pagination?.page && pagination?.limit 
      ? (pagination.page - 1) * pagination.limit 
      : undefined;

    return prisma.user.findMany({
      where,
      include: {
        areaAssignments: {
          include: {
            area: true
          }
        }
      },
      skip,
      take: pagination?.limit,
      orderBy: { createdAt: 'desc' }
    });
  }

  // Beauty Area operations
  static async createBeautyArea(data: CreateBeautyAreaDto) {
    return prisma.beautyArea.create({
      data
    });
  }

  static async getBeautyAreaById(id: string) {
    return prisma.beautyArea.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            exams: true,
            userAssignments: true
          }
        }
      }
    });
  }

  static async getActiveBeautyAreas() {
    return prisma.beautyArea.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            exams: true,
            userAssignments: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });
  }

  static async updateBeautyArea(id: string, data: UpdateBeautyAreaDto) {
    return prisma.beautyArea.update({
      where: { id },
      data
    });
  }

  static async deleteBeautyArea(id: string) {
    return prisma.beautyArea.delete({
      where: { id }
    });
  }

  // User Area Assignment operations
  static async assignAreasToUser(userId: string, areaIds: string[]) {
    // Remove existing assignments
    await prisma.userAreaAssignment.deleteMany({
      where: { userId }
    });

    // Create new assignments
    const assignments = areaIds.map(areaId => ({
      userId,
      areaId
    }));

    return prisma.userAreaAssignment.createMany({
      data: assignments
    });
  }

  static async getUserAreas(userId: string) {
    return prisma.userAreaAssignment.findMany({
      where: { userId },
      include: {
        area: true
      }
    });
  }

  // Exam operations
  static async createExam(data: CreateExamDto, createdBy: string) {
    const maxScore = data.questions.reduce((sum, q) => sum + Number(q.maxPoints), 0);

    return prisma.exam.create({
      data: {
        studentName: data.studentName,
        studentId: data.studentId,
        areaId: data.areaId,
        createdBy,
        maxScore,
        questions: {
          create: data.questions
        }
      },
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      }
    });
  }

  static async getExamById(id: string) {
    return prisma.exam.findUnique({
      where: { id },
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      }
    });
  }

  static async getExams(filters?: ExamFilters, pagination?: PaginationOptions) {
    const where: any = {};
    
    if (filters?.areaId) where.areaId = filters.areaId;
    if (filters?.createdBy) where.createdBy = filters.createdBy;
    if (filters?.status) where.status = filters.status;
    if (filters?.studentName) {
      where.studentName = {
        contains: filters.studentName,
        mode: 'insensitive'
      };
    }
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = filters.dateFrom;
      if (filters.dateTo) where.createdAt.lte = filters.dateTo;
    }

    const skip = pagination?.page && pagination?.limit 
      ? (pagination.page - 1) * pagination.limit 
      : undefined;

    return prisma.exam.findMany({
      where,
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      },
      skip,
      take: pagination?.limit,
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateExamScore(examId: string, questionId: string, assignedPoints: number) {
    // Update the question score
    await prisma.examQuestion.update({
      where: { id: questionId },
      data: { assignedPoints }
    });

    // Recalculate total score
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });

    if (exam) {
      const totalScore = exam.questions.reduce((sum, q) => {
        return sum + (Number(q.assignedPoints) || 0);
      }, 0);

      return prisma.exam.update({
        where: { id: examId },
        data: { totalScore }
      });
    }
  }

  static async finalizeExam(examId: string, data: FinalizeExamDto) {
    return prisma.exam.update({
      where: { id: examId },
      data: {
        status: ExamStatus.FINALIZED,
        observations: data.observations,
        finalizedAt: new Date()
      },
      include: {
        area: true,
        creator: true,
        questions: {
          orderBy: { questionOrder: 'asc' }
        }
      }
    });
  }

  // Statistics and reports
  static async getExamStatsByArea(areaId: string) {
    const totalExams = await prisma.exam.count({
      where: { areaId }
    });

    const completedExams = await prisma.exam.count({
      where: { 
        areaId,
        status: ExamStatus.FINALIZED
      }
    });

    const averageScore = await prisma.exam.aggregate({
      where: { 
        areaId,
        status: ExamStatus.FINALIZED
      },
      _avg: {
        totalScore: true
      }
    });

    return {
      totalExams,
      completedExams,
      averageScore: averageScore._avg.totalScore || 0
    };
  }

  static async getSystemStats() {
    const totalUsers = await prisma.user.count();
    const totalAreas = await prisma.beautyArea.count({ where: { isActive: true } });
    const totalExams = await prisma.exam.count();
    const completedExams = await prisma.exam.count({ where: { status: ExamStatus.FINALIZED } });

    return {
      totalUsers,
      totalAreas,
      totalExams,
      completedExams
    };
  }
}