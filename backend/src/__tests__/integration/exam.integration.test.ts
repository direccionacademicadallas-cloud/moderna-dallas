import request from 'supertest';
import express from 'express';
import { examRoutes } from '../../routes/exam.routes';
import { ExamService } from '../../services/exam.service';
import { authMiddleware } from '../../middleware/auth.middleware';

// Mock the ExamService and auth middleware
jest.mock('../../services/exam.service');
jest.mock('../../middleware/auth.middleware');

const app = express();
app.use(express.json());
app.use('/api/exams', examRoutes);

describe('Exam Integration Tests', () => {
  let mockExamService: jest.Mocked<ExamService>;

  beforeEach(() => {
    mockExamService = new ExamService() as jest.Mocked<ExamService>;
    
    // Mock auth middleware to always pass
    (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
      req.user = { id: 'user-123', accessLevel: 1 };
      next();
    });
    
    jest.clearAllMocks();
  });

  describe('POST /api/exams', () => {
    it('should create exam successfully', async () => {
      const examData = {
        studentName: 'John Doe',
        studentId: 'STU001',
        areaId: 'area-123',
        questions: [
          { questionText: 'Theory question', questionType: 'theoretical', maxPoints: 10 }
        ]
      };

      const mockExam = {
        id: 'exam-123',
        ...examData,
        createdBy: 'user-123',
        status: 'draft',
        totalScore: 0,
        maxScore: 10
      };

      mockExamService.createExam = jest.fn().mockResolvedValue(mockExam);

      const response = await request(app)
        .post('/api/exams')
        .send(examData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.exam.id).toBe('exam-123');
      expect(mockExamService.createExam).toHaveBeenCalledWith({
        ...examData,
        createdBy: 'user-123'
      });
    });

    it('should return 400 for invalid exam data', async () => {
      const response = await request(app)
        .post('/api/exams')
        .send({
          studentName: '', // Invalid empty name
          areaId: 'area-123'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/exams/:examId/score', () => {
    it('should update exam score successfully', async () => {
      const examId = 'exam-123';
      const questionId = 'question-123';
      const points = 8;

      const mockUpdatedExam = {
        id: examId,
        totalScore: 8,
        maxScore: 10
      };

      mockExamService.updateExamScore = jest.fn().mockResolvedValue(mockUpdatedExam);

      const response = await request(app)
        .put(`/api/exams/${examId}/score`)
        .send({ questionId, points });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.exam.totalScore).toBe(8);
      expect(mockExamService.updateExamScore).toHaveBeenCalledWith(examId, questionId, points);
    });

    it('should return 400 for invalid score data', async () => {
      const response = await request(app)
        .put('/api/exams/exam-123/score')
        .send({ points: -5 }); // Invalid negative points

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/exams/:examId/finalize', () => {
    it('should finalize exam successfully', async () => {
      const examId = 'exam-123';
      const observations = 'Good performance';

      const mockFinalizedExam = {
        id: examId,
        status: 'finalized',
        observations,
        completedAt: new Date()
      };

      mockExamService.finalizeExam = jest.fn().mockResolvedValue(mockFinalizedExam);

      const response = await request(app)
        .put(`/api/exams/${examId}/finalize`)
        .send({ observations });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.exam.status).toBe('finalized');
      expect(mockExamService.finalizeExam).toHaveBeenCalledWith(examId, observations);
    });
  });

  describe('GET /api/exams/my-exams', () => {
    it('should return user exams for level 1 user', async () => {
      const mockExams = [
        { id: 'exam-1', studentName: 'Student 1', createdBy: 'user-123' },
        { id: 'exam-2', studentName: 'Student 2', createdBy: 'user-123' }
      ];

      mockExamService.getExamsByCreator = jest.fn().mockResolvedValue(mockExams);

      const response = await request(app)
        .get('/api/exams/my-exams');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.exams).toEqual(mockExams);
      expect(mockExamService.getExamsByCreator).toHaveBeenCalledWith('user-123');
    });
  });

  describe('GET /api/exams/area/:areaId', () => {
    it('should return area exams for level 2+ users', async () => {
      // Mock level 2 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-456', accessLevel: 2 };
        next();
      });

      const areaId = 'area-123';
      const mockExams = [
        { id: 'exam-1', areaId, studentName: 'Student 1' },
        { id: 'exam-2', areaId, studentName: 'Student 2' }
      ];

      mockExamService.getExamsByArea = jest.fn().mockResolvedValue(mockExams);

      const response = await request(app)
        .get(`/api/exams/area/${areaId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.exams).toEqual(mockExams);
      expect(mockExamService.getExamsByArea).toHaveBeenCalledWith(areaId);
    });

    it('should return 403 for level 1 users', async () => {
      // Reset to level 1 user
      (authMiddleware as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
        req.user = { id: 'user-123', accessLevel: 1 };
        next();
      });

      const response = await request(app)
        .get('/api/exams/area/area-123');

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });
});