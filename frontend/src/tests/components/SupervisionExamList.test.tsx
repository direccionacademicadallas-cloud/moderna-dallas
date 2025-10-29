import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { SupervisionExamList } from '../../components/SupervisionExamList';
import { AuthContext } from '../../contexts/AuthContext';

// Mock the exam service
vi.mock('../../services/exam.service', () => ({
  examService: {
    getExamsByArea: vi.fn(),
  },
}));

const mockUser = {
  id: 'user-123',
  name: 'Test Supervisor',
  email: 'supervisor@example.com',
  accessLevel: 2 as const,
};

const mockAuthContext = {
  user: mockUser,
  login: vi.fn(),
  logout: vi.fn(),
  isLoading: false,
};

const mockArea = {
  id: 'area-123',
  name: 'Maquillaje',
  description: 'Área de maquillaje profesional',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockExams = [
  {
    id: 'exam-1',
    studentName: 'Juan Pérez',
    studentId: 'STU001',
    areaId: 'area-123',
    createdBy: 'teacher-1',
    status: 'completed' as const,
    totalScore: 85,
    maxScore: 100,
    observations: 'Buen desempeño general',
    createdAt: new Date('2024-01-15'),
    completedAt: new Date('2024-01-15'),
    creator: { name: 'Prof. García', email: 'garcia@example.com' },
    area: mockArea,
    questions: [],
  },
  {
    id: 'exam-2',
    studentName: 'María López',
    studentId: 'STU002',
    areaId: 'area-123',
    createdBy: 'teacher-2',
    status: 'finalized' as const,
    totalScore: 92,
    maxScore: 100,
    observations: 'Excelente trabajo',
    createdAt: new Date('2024-01-16'),
    completedAt: new Date('2024-01-16'),
    creator: { name: 'Prof. Martínez', email: 'martinez@example.com' },
    area: mockArea,
    questions: [],
  },
  {
    id: 'exam-3',
    studentName: 'Carlos Ruiz',
    studentId: 'STU003',
    areaId: 'area-123',
    createdBy: 'teacher-1',
    status: 'draft' as const,
    totalScore: 0,
    maxScore: 100,
    observations: '',
    createdAt: new Date('2024-01-17'),
    completedAt: null,
    creator: { name: 'Prof. García', email: 'garcia@example.com' },
    area: mockArea,
    questions: [],
  },
];

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <AuthContext.Provider value={mockAuthContext}>
      {component}
    </AuthContext.Provider>
  );
};

describe('SupervisionExamList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render exam list with correct data', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
      expect(screen.getByText('María López')).toBeInTheDocument();
      expect(screen.getByText('Carlos Ruiz')).toBeInTheDocument();
    });

    // Check student IDs
    expect(screen.getByText('STU001')).toBeInTheDocument();
    expect(screen.getByText('STU002')).toBeInTheDocument();
    expect(screen.getByText('STU003')).toBeInTheDocument();

    // Check scores
    expect(screen.getByText('85/100')).toBeInTheDocument();
    expect(screen.getByText('92/100')).toBeInTheDocument();
    expect(screen.getByText('0/100')).toBeInTheDocument();

    // Check creators
    expect(screen.getByText('Prof. García')).toBeInTheDocument();
    expect(screen.getByText('Prof. Martínez')).toBeInTheDocument();
  });

  it('should display correct status badges', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText('Completado')).toBeInTheDocument();
      expect(screen.getByText('Finalizado')).toBeInTheDocument();
      expect(screen.getByText('Borrador')).toBeInTheDocument();
    });
  });

  it('should filter exams by student name', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
    });

    // Filter by student name
    const searchInput = screen.getByPlaceholderText(/buscar por estudiante/i);
    fireEvent.change(searchInput, { target: { value: 'María' } });

    await waitFor(() => {
      expect(screen.getByText('María López')).toBeInTheDocument();
      expect(screen.queryByText('Juan Pérez')).not.toBeInTheDocument();
      expect(screen.queryByText('Carlos Ruiz')).not.toBeInTheDocument();
    });
  });

  it('should filter exams by status', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(
        screen.getAllByText(/Completado|Finalizado|Borrador/)
      ).toHaveLength(3);
    });

    // Filter by status
    const statusFilter = screen.getByLabelText(/filtrar por estado/i);
    fireEvent.change(statusFilter, { target: { value: 'finalized' } });

    await waitFor(() => {
      expect(screen.getByText('María López')).toBeInTheDocument();
      expect(screen.queryByText('Juan Pérez')).not.toBeInTheDocument();
      expect(screen.queryByText('Carlos Ruiz')).not.toBeInTheDocument();
    });
  });

  it('should sort exams by date', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
    });

    // Check initial order (should be newest first by default)
    const examRows = screen.getAllByRole('row');
    expect(examRows[1]).toHaveTextContent('Carlos Ruiz'); // Most recent
    expect(examRows[2]).toHaveTextContent('María López');
    expect(examRows[3]).toHaveTextContent('Juan Pérez'); // Oldest

    // Change sort to oldest first
    const sortSelect = screen.getByLabelText(/ordenar por/i);
    fireEvent.change(sortSelect, { target: { value: 'date-asc' } });

    await waitFor(() => {
      const updatedRows = screen.getAllByRole('row');
      expect(updatedRows[1]).toHaveTextContent('Juan Pérez'); // Oldest first
      expect(updatedRows[2]).toHaveTextContent('María López');
      expect(updatedRows[3]).toHaveTextContent('Carlos Ruiz'); // Most recent last
    });
  });

  it('should sort exams by score', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
    });

    // Sort by score (highest first)
    const sortSelect = screen.getByLabelText(/ordenar por/i);
    fireEvent.change(sortSelect, { target: { value: 'score-desc' } });

    await waitFor(() => {
      const examRows = screen.getAllByRole('row');
      expect(examRows[1]).toHaveTextContent('María López'); // 92/100
      expect(examRows[2]).toHaveTextContent('Juan Pérez'); // 85/100
      expect(examRows[3]).toHaveTextContent('Carlos Ruiz'); // 0/100
    });
  });

  it('should open exam detail modal when clicking on exam', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
    });

    // Click on exam row
    const examRow = screen.getByText('Juan Pérez').closest('tr');
    fireEvent.click(examRow!);

    await waitFor(() => {
      expect(screen.getByText(/detalle del examen/i)).toBeInTheDocument();
      expect(screen.getByText('Buen desempeño general')).toBeInTheDocument();
    });
  });

  it('should display empty state when no exams found', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue([]);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(
        screen.getByText(/no se encontraron exámenes/i)
      ).toBeInTheDocument();
    });
  });

  it('should display loading state', () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    expect(screen.getByText(/cargando exámenes/i)).toBeInTheDocument();
  });

  it('should handle API error gracefully', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockRejectedValue(
      new Error('Network error')
    );

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      expect(screen.getByText(/error al cargar exámenes/i)).toBeInTheDocument();
    });
  });

  it('should calculate and display statistics', async () => {
    const { examService } = await import('../../services/exam.service');
    vi.mocked(examService.getExamsByArea).mockResolvedValue(mockExams);

    renderWithProviders(<SupervisionExamList area={mockArea} />);

    await waitFor(() => {
      // Should show total exams
      expect(screen.getByText(/3 exámenes/i)).toBeInTheDocument();

      // Should show completed exams
      expect(screen.getByText(/2 completados/i)).toBeInTheDocument();

      // Should show average score (85 + 92) / 2 = 88.5
      expect(screen.getByText(/88\.5% promedio/i)).toBeInTheDocument();
    });
  });
});
