import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../../App';
import { AuthContext } from '../../contexts/AuthContext';
import { NotificationContext } from '../../contexts/NotificationContext';

// Mock all services
vi.mock('../../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    validateToken: vi.fn(),
    getCurrentUser: vi.fn(),
  },
}));

vi.mock('../../services/exam.service', () => ({
  examService: {
    createExam: vi.fn(),
    updateExamScore: vi.fn(),
    finalizeExam: vi.fn(),
    getMyExams: vi.fn(),
  },
}));

vi.mock('../../services/area.service', () => ({
  areaService: {
    getAreas: vi.fn(),
    getAreasByUser: vi.fn(),
  },
}));

const mockUser = {
  id: 'user-123',
  name: 'Test Teacher',
  email: 'teacher@example.com',
  accessLevel: 1 as const,
};

const mockAuthContext = {
  user: mockUser,
  login: vi.fn(),
  logout: vi.fn(),
  isLoading: false,
};

const mockNotificationContext = {
  showNotification: vi.fn(),
  notifications: [],
};

const mockAreas = [
  {
    id: 'area-1',
    name: 'Maquillaje',
    description: 'Área de maquillaje profesional',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'area-2',
    name: 'Peinados',
    description: 'Área de peinados y estilismo',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const renderApp = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthContext.Provider value={mockAuthContext}>
          <NotificationContext.Provider value={mockNotificationContext}>
            <App />
          </NotificationContext.Provider>
        </AuthContext.Provider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Exam Creation Flow E2E', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock area service to return areas
    const { areaService } = require('../../services/area.service');
    areaService.getAreas.mockResolvedValue(mockAreas);
    areaService.getAreasByUser.mockResolvedValue(mockAreas);

    // Mock exam service
    const { examService } = require('../../services/exam.service');
    examService.getMyExams.mockResolvedValue([]);
  });

  it('should complete full exam creation and scoring flow', async () => {
    const { examService } = require('../../services/exam.service');

    // Mock exam creation
    const mockCreatedExam = {
      id: 'exam-123',
      studentName: 'John Doe',
      studentId: 'STU001',
      areaId: 'area-1',
      createdBy: 'user-123',
      status: 'draft',
      totalScore: 0,
      maxScore: 20,
      observations: '',
      createdAt: new Date(),
      completedAt: null,
      questions: [
        {
          id: 'question-1',
          examId: 'exam-123',
          questionText: 'What are the primary colors?',
          questionType: 'theoretical',
          maxPoints: 10,
          assignedPoints: null,
          questionOrder: 1,
          createdAt: new Date(),
        },
        {
          id: 'question-2',
          examId: 'exam-123',
          questionText: 'Apply basic foundation technique',
          questionType: 'practical',
          maxPoints: 10,
          assignedPoints: null,
          questionOrder: 2,
          createdAt: new Date(),
        },
      ],
    };

    examService.createExam.mockResolvedValue(mockCreatedExam);
    examService.updateExamScore.mockImplementation(
      (examId, questionId, points) => {
        const updatedExam = { ...mockCreatedExam };
        const question = updatedExam.questions.find(q => q.id === questionId);
        if (question) {
          question.assignedPoints = points;
          updatedExam.totalScore = updatedExam.questions.reduce(
            (sum, q) => sum + (q.assignedPoints || 0),
            0
          );
        }
        return Promise.resolve(updatedExam);
      }
    );

    examService.finalizeExam.mockResolvedValue({
      ...mockCreatedExam,
      status: 'finalized',
      observations: 'Excellent work',
      completedAt: new Date(),
    });

    renderApp();

    // Wait for dashboard to load
    await waitFor(() => {
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });

    // Navigate to create exam
    const createExamButton = screen.getByRole('button', {
      name: /crear examen/i,
    });
    fireEvent.click(createExamButton);

    // Select area
    await waitFor(() => {
      expect(screen.getByText('Maquillaje')).toBeInTheDocument();
    });

    const areaCard = screen.getByText('Maquillaje').closest('div');
    fireEvent.click(areaCard!);

    // Fill exam form
    await waitFor(() => {
      expect(
        screen.getByLabelText(/nombre del estudiante/i)
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/nombre del estudiante/i), {
      target: { value: 'John Doe' },
    });

    fireEvent.change(screen.getByLabelText(/id del estudiante/i), {
      target: { value: 'STU001' },
    });

    // Add questions
    const addQuestionButton = screen.getByRole('button', {
      name: /agregar pregunta/i,
    });

    // Add first question
    fireEvent.click(addQuestionButton);
    const questionInputs =
      screen.getAllByPlaceholderText(/texto de la pregunta/i);
    fireEvent.change(questionInputs[0], {
      target: { value: 'What are the primary colors?' },
    });

    const pointsInputs = screen.getAllByLabelText(/puntos máximos/i);
    fireEvent.change(pointsInputs[0], {
      target: { value: '10' },
    });

    // Add second question
    fireEvent.click(addQuestionButton);
    const updatedQuestionInputs =
      screen.getAllByPlaceholderText(/texto de la pregunta/i);
    fireEvent.change(updatedQuestionInputs[1], {
      target: { value: 'Apply basic foundation technique' },
    });

    const updatedPointsInputs = screen.getAllByLabelText(/puntos máximos/i);
    fireEvent.change(updatedPointsInputs[1], {
      target: { value: '10' },
    });

    // Select practical type for second question
    const typeSelects = screen.getAllByDisplayValue('theoretical');
    fireEvent.change(typeSelects[1], { target: { value: 'practical' } });

    // Create exam
    const createButton = screen.getByRole('button', { name: /crear examen/i });
    fireEvent.click(createButton);

    // Wait for exam to be created and form to switch to scoring mode
    await waitFor(() => {
      expect(examService.createExam).toHaveBeenCalledWith({
        studentName: 'John Doe',
        studentId: 'STU001',
        areaId: 'area-1',
        questions: expect.arrayContaining([
          expect.objectContaining({
            questionText: 'What are the primary colors?',
            questionType: 'theoretical',
            maxPoints: 10,
          }),
          expect.objectContaining({
            questionText: 'Apply basic foundation technique',
            questionType: 'practical',
            maxPoints: 10,
          }),
        ]),
      });
    });

    // Score the questions
    await waitFor(() => {
      const scoreInputs = screen.getAllByDisplayValue('0');
      expect(scoreInputs).toHaveLength(2);
    });

    const scoreInputs = screen.getAllByDisplayValue('0');

    // Score first question
    fireEvent.change(scoreInputs[0], { target: { value: '8' } });
    fireEvent.blur(scoreInputs[0]);

    await waitFor(() => {
      expect(examService.updateExamScore).toHaveBeenCalledWith(
        'exam-123',
        'question-1',
        8
      );
    });

    // Score second question
    fireEvent.change(scoreInputs[1], { target: { value: '9' } });
    fireEvent.blur(scoreInputs[1]);

    await waitFor(() => {
      expect(examService.updateExamScore).toHaveBeenCalledWith(
        'exam-123',
        'question-2',
        9
      );
    });

    // Add observations and finalize
    const observationsInput = screen.getByLabelText(/observaciones/i);
    fireEvent.change(observationsInput, {
      target: { value: 'Excellent work' },
    });

    const finalizeButton = screen.getByRole('button', {
      name: /finalizar examen/i,
    });
    fireEvent.click(finalizeButton);

    // Confirm finalization
    await waitFor(() => {
      expect(examService.finalizeExam).toHaveBeenCalledWith(
        'exam-123',
        'Excellent work'
      );
    });

    // Verify success notification
    expect(mockNotificationContext.showNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        message: expect.stringContaining('finalizado'),
      })
    );
  });

  it('should handle validation errors during exam creation', async () => {
    renderApp();

    // Wait for dashboard to load
    await waitFor(() => {
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });

    // Navigate to create exam
    const createExamButton = screen.getByRole('button', {
      name: /crear examen/i,
    });
    fireEvent.click(createExamButton);

    // Select area
    await waitFor(() => {
      expect(screen.getByText('Maquillaje')).toBeInTheDocument();
    });

    const areaCard = screen.getByText('Maquillaje').closest('div');
    fireEvent.click(areaCard!);

    // Try to submit without filling required fields
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /crear examen/i })
      ).toBeInTheDocument();
    });

    const createButton = screen.getByRole('button', { name: /crear examen/i });
    fireEvent.click(createButton);

    // Check for validation errors
    await waitFor(() => {
      expect(
        screen.getByText(/nombre del estudiante es requerido/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/id del estudiante es requerido/i)
      ).toBeInTheDocument();
    });
  });
});
