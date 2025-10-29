import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { ExamForm } from '../../components/ExamForm';
import { AuthContext } from '../../contexts/AuthContext';
import { NotificationContext } from '../../contexts/NotificationContext';

// Mock the exam service
vi.mock('../../services/exam.service', () => ({
  examService: {
    createExam: vi.fn(),
    updateExamScore: vi.fn(),
    finalizeExam: vi.fn(),
  },
}));

const mockAuthContext = {
  user: {
    id: 'user-123',
    accessLevel: 1,
    name: 'Test User',
    email: 'test@example.com',
  },
  login: vi.fn(),
  logout: vi.fn(),
  isLoading: false,
};

const mockNotificationContext = {
  showNotification: vi.fn(),
  notifications: [],
};

const mockArea = {
  id: 'area-123',
  name: 'Maquillaje',
  description: 'Área de maquillaje profesional',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <AuthContext.Provider value={mockAuthContext}>
      <NotificationContext.Provider value={mockNotificationContext}>
        {component}
      </NotificationContext.Provider>
    </AuthContext.Provider>
  );
};

describe('ExamForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render exam form with student information fields', () => {
    renderWithProviders(<ExamForm area={mockArea} onClose={vi.fn()} />);

    expect(screen.getByLabelText(/nombre del estudiante/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/id del estudiante/i)).toBeInTheDocument();
    expect(screen.getByText('Maquillaje')).toBeInTheDocument();
  });

  it('should validate required fields', async () => {
    renderWithProviders(<ExamForm area={mockArea} onClose={vi.fn()} />);

    const submitButton = screen.getByRole('button', { name: /crear examen/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/nombre del estudiante es requerido/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/id del estudiante es requerido/i)
      ).toBeInTheDocument();
    });
  });

  it('should create exam with questions when form is submitted', async () => {
    const { examService } = await import('../../services/exam.service');
    const mockCreateExam = vi.mocked(examService.createExam);

    mockCreateExam.mockResolvedValue({
      id: 'exam-123',
      studentName: 'John Doe',
      studentId: 'STU001',
      areaId: 'area-123',
      createdBy: 'user-123',
      status: 'draft',
      totalScore: 0,
      maxScore: 25,
      observations: '',
      createdAt: new Date(),
      completedAt: null,
      questions: [],
    });

    const onClose = vi.fn();
    renderWithProviders(<ExamForm area={mockArea} onClose={onClose} />);

    // Fill in student information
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
    fireEvent.click(addQuestionButton);

    const questionInputs =
      screen.getAllByPlaceholderText(/texto de la pregunta/i);
    fireEvent.change(questionInputs[0], {
      target: { value: 'What is the basic color theory?' },
    });

    const pointsInputs = screen.getAllByLabelText(/puntos máximos/i);
    fireEvent.change(pointsInputs[0], {
      target: { value: '10' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /crear examen/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreateExam).toHaveBeenCalledWith({
        studentName: 'John Doe',
        studentId: 'STU001',
        areaId: 'area-123',
        questions: expect.arrayContaining([
          expect.objectContaining({
            questionText: 'What is the basic color theory?',
            maxPoints: 10,
            questionType: 'theoretical',
          }),
        ]),
      });
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('should update exam scores when scoring', async () => {
    const { examService } = await import('../../services/exam.service');
    const mockUpdateScore = vi.mocked(examService.updateExamScore);

    const existingExam = {
      id: 'exam-123',
      studentName: 'John Doe',
      studentId: 'STU001',
      areaId: 'area-123',
      createdBy: 'user-123',
      status: 'draft' as const,
      totalScore: 0,
      maxScore: 25,
      observations: '',
      createdAt: new Date(),
      completedAt: null,
      questions: [
        {
          id: 'question-1',
          examId: 'exam-123',
          questionText: 'Theory question',
          questionType: 'theoretical' as const,
          maxPoints: 10,
          assignedPoints: null,
          questionOrder: 1,
          createdAt: new Date(),
        },
      ],
    };

    mockUpdateScore.mockResolvedValue({
      ...existingExam,
      totalScore: 8,
    });

    renderWithProviders(
      <ExamForm area={mockArea} onClose={vi.fn()} exam={existingExam} />
    );

    // Find and update score input
    const scoreInput = screen.getByDisplayValue('0');
    fireEvent.change(scoreInput, { target: { value: '8' } });
    fireEvent.blur(scoreInput);

    await waitFor(() => {
      expect(mockUpdateScore).toHaveBeenCalledWith('exam-123', 'question-1', 8);
    });
  });

  it('should finalize exam when finalize button is clicked', async () => {
    const { examService } = await import('../../services/exam.service');
    const mockFinalizeExam = vi.mocked(examService.finalizeExam);

    const existingExam = {
      id: 'exam-123',
      studentName: 'John Doe',
      studentId: 'STU001',
      areaId: 'area-123',
      createdBy: 'user-123',
      status: 'draft' as const,
      totalScore: 20,
      maxScore: 25,
      observations: '',
      createdAt: new Date(),
      completedAt: null,
      questions: [],
    };

    mockFinalizeExam.mockResolvedValue({
      ...existingExam,
      status: 'finalized',
      observations: 'Good performance',
      completedAt: new Date(),
    });

    const onClose = vi.fn();
    renderWithProviders(
      <ExamForm area={mockArea} onClose={onClose} exam={existingExam} />
    );

    // Add observations
    const observationsInput = screen.getByLabelText(/observaciones/i);
    fireEvent.change(observationsInput, {
      target: { value: 'Good performance' },
    });

    // Click finalize button
    const finalizeButton = screen.getByRole('button', {
      name: /finalizar examen/i,
    });
    fireEvent.click(finalizeButton);

    await waitFor(() => {
      expect(mockFinalizeExam).toHaveBeenCalledWith(
        'exam-123',
        'Good performance'
      );
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('should display progress bar with correct percentage', () => {
    const examWithScore = {
      id: 'exam-123',
      studentName: 'John Doe',
      studentId: 'STU001',
      areaId: 'area-123',
      createdBy: 'user-123',
      status: 'draft' as const,
      totalScore: 15,
      maxScore: 25,
      observations: '',
      createdAt: new Date(),
      completedAt: null,
      questions: [],
    };

    renderWithProviders(
      <ExamForm area={mockArea} onClose={vi.fn()} exam={examWithScore} />
    );

    // Progress should be 15/25 = 60%
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '60');
  });
});
