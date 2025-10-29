import { ExamService } from '../../services/exam.service';
import { PrismaClient } from '@prisma/client';

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('ExamService', () => {
  let examService: ExamService;

  beforeEach(() => {
    examService = new ExamService();
    jest.clearAllMocks();
  });

  describe('createExam', () => {
    it('should create exam with questions successfully', async () => {
      const examData = {
        studentName: 'John Doe',
        studentId: 'STU001',
        areaId: 'area-123',
        createdBy: 'user-123',
        questions: [
          { questionText: 'Theory question 1', questionType: 'theoretical' as const, maxPoints: 10 },
          { questionText: 'Practical question 1', questionType: 'practical' as const, maxPoints: 15 }
        ]
      };

      const mockExam = {
        id: 'exam-123',
        studentName: examData.studentName,
        studentId: examData.studentId,
        areaId: examData.areaId,
        createdBy: examData.createdBy,
        status: 'draft',
        totalScore: 0,
        maxScore: 25
      };

      mockPrisma.exam.create = jest.fn().mockResolvedValue(mockExam);
      mockPrisma.examQuestion.createMany = jest.fn().mockResolvedValue({ count: 2 });

      const result = await examService.createExam(examData);

      expect(mockPrisma.exam.create).toHaveBeenCalledWith({
        data: {
          studentName: examData.studentName,
          studentId: examData.studentId,
          areaId: examData.areaId,
          createdBy: examData.createdBy,
          maxScore: 25
        }
      });

      expect(mockPrisma.examQuestion.createMany).toHaveBeenCalledWith({
        data: examData.questions.map((q, index) => ({
          examId: mockExam.id,
          questionText: q.questionText,
          questionType: q.questionType,
          maxPoints: q.maxPoints,
          questionOrder: index + 1
        }))
      });

      expect(result.id).toBe(mockExam.id);
    });
  });

  describe('updateExamScore', () => {
    it('should update question score and recalculate total', async () => {
      const examId = 'exam-123';
      const questionId = 'question-123';
      const points = 8;

      const mockQuestion = {
        id: questionId,
        examId,
        maxPoints: 10,
        assignedPoints: null
      };

      const mockExam = {
        id: examId,
        totalScore: 0,
        maxScore: 25
      };

      const mockUpdatedExam = {
        ...mockExam,
        totalScore: 8
      };

      mockPrisma.examQuestion.findUnique = jest.fn().mockResolvedValue(mockQuestion);
      mockPrisma.examQuestion.update = jest.fn().mockResolvedValue({
        ...mockQuestion,
        assignedPoints: points
      });
      mockPrisma.examQuestion.findMany = jest.fn().mockResolvedValue([
        { assignedPoints: 8 },
        { assignedPoints: null }
      ]);
      mockPrisma.exam.update = jest.fn().mockResolvedValue(mockUpdatedExam);

      const result = await examService.updateExamScore(examId, questionId, points);

      expect(mockPrisma.examQuestion.update).toHaveBeenCalledWith({
        where: { id: questionId },
        data: { assignedPoints: points }
      });

      expect(mockPrisma.exam.update).toHaveBeenCalledWith({
        where: { id: examId },
        data: { totalScore: 8 }
      });

      expect(result.totalScore).toBe(8);
    });

    it('should throw error if points exceed maximum', async () => {
      const mockQuestion = {
        id: 'question-123',
        examId: 'exam-123',
        maxPoints: 10,
        assignedPoints: null
      };

      mockPrisma.examQuestion.findUnique = jest.fn().mockResolvedValue(mockQuestion);

      await expect(examService.updateExamScore('exam-123', 'question-123', 15))
        .rejects.toThrow('Points cannot exceed maximum allowed');
    });
  });

  describe('finalizeExam', () => {
    it('should finalize exam successfully', async () => {
      const examId = 'exam-123';
      const observations = 'Good performance overall';

      const mockExam = {
        id: examId,
        status: 'draft',
        totalScore: 20,
        maxScore: 25
      };

      mockPrisma.exam.findUnique = jest.fn().mockResolvedValue(mockExam);
      mockPrisma.exam.update = jest.fn().mockResolvedValue({
        ...mockExam,
        status: 'finalized',
        observations,
        completedAt: new Date()
      });

      const result = await examService.finalizeExam(examId, observations);

      expect(mockPrisma.exam.update).toHaveBeenCalledWith({
        where: { id: examId },
        data: {
          status: 'finalized',
          observations,
          completedAt: expect.any(Date)
        }
      });

      expect(result.status).toBe('finalized');
    });

    it('should throw error if exam already finalized', async () => {
      mockPrisma.exam.findUnique = jest.fn().mockResolvedValue({
        id: 'exam-123',
        status: 'finalized'
      });

      await expect(examService.finalizeExam('exam-123', 'observations'))
        .rejects.toThrow('Exam is already finalized');
    });
  });

  describe('getExamsByCreator', () => {
    it('should return exams created by specific user', async () => {
      const userId = 'user-123';
      const mockExams = [
        { id: 'exam-1', createdBy: userId, studentName: 'Student 1' },
        { id: 'exam-2', createdBy: userId, studentName: 'Student 2' }
      ];

      mockPrisma.exam.findMany = jest.fn().mockResolvedValue(mockExams);

      const result = await examService.getExamsByCreator(userId);

      expect(mockPrisma.exam.findMany).toHaveBeenCalledWith({
        where: { createdBy: userId },
        include: {
          area: true,
          questions: true,
          creator: { select: { name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      expect(result).toEqual(mockExams);
    });
  });
});