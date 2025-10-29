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

vi.mock('../../services/user.service', () => ({
  userService: {
    getUsers: vi.fn(),
    getUsersByAccessLevel: vi.fn(),
    createUser: vi.fn(),
    updateUserAccessLevel: vi.fn(),
    assignAreasToUser: vi.fn(),
    deleteUser: vi.fn(),
  },
}));

vi.mock('../../services/area.service', () => ({
  areaService: {
    getAreas: vi.fn(),
    getAreasByUser: vi.fn(),
  },
}));

const mockDirectorUser = {
  id: 'director-123',
  name: 'Director Test',
  email: 'director@example.com',
  accessLevel: 3 as const,
};

const mockAuthContext = {
  user: mockDirectorUser,
  login: vi.fn(),
  logout: vi.fn(),
  isLoading: false,
};

const mockNotificationContext = {
  showNotification: vi.fn(),
  notifications: [],
};

const mockUsers = [
  {
    id: 'user-1',
    name: 'Profesor García',
    email: 'garcia@example.com',
    googleId: 'google-garcia',
    accessLevel: 1 as const,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'user-2',
    name: 'Supervisora López',
    email: 'lopez@example.com',
    googleId: 'google-lopez',
    accessLevel: 2 as const,
    isActive: true,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
];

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

describe('User Management Flow E2E', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock services
    const { userService } = require('../../services/user.service');
    const { areaService } = require('../../services/area.service');

    userService.getUsers.mockResolvedValue(mockUsers);
    userService.getUsersByAccessLevel.mockResolvedValue([]);
    areaService.getAreas.mockResolvedValue(mockAreas);
    areaService.getAreasByUser.mockResolvedValue(mockAreas);
  });

  it('should complete full user management flow', async () => {
    const { userService } = require('../../services/user.service');

    renderApp();

    // Wait for dashboard to load
    await waitFor(() => {
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });

    // Navigate to user management
    const userManagementLink = screen.getByText(/gestión de usuarios/i);
    fireEvent.click(userManagementLink);

    // Wait for user list to load
    await waitFor(() => {
      expect(screen.getByText('Profesor García')).toBeInTheDocument();
      expect(screen.getByText('Supervisora López')).toBeInTheDocument();
    });

    // Check user details are displayed
    expect(screen.getByText('garcia@example.com')).toBeInTheDocument();
    expect(screen.getByText('lopez@example.com')).toBeInTheDocument();
    expect(screen.getByText('Nivel 1')).toBeInTheDocument();
    expect(screen.getByText('Nivel 2')).toBeInTheDocument();

    // Create new user
    const createUserButton = screen.getByRole('button', {
      name: /crear usuario/i,
    });
    fireEvent.click(createUserButton);

    // Fill user form
    await waitFor(() => {
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });

    const newUserData = {
      email: 'nuevo@example.com',
      name: 'Nuevo Profesor',
      googleId: 'google-nuevo',
      accessLevel: 1,
    };

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: newUserData.email },
    });
    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: newUserData.name },
    });
    fireEvent.change(screen.getByLabelText(/google id/i), {
      target: { value: newUserData.googleId },
    });
    fireEvent.change(screen.getByLabelText(/nivel de acceso/i), {
      target: { value: newUserData.accessLevel.toString() },
    });

    // Mock user creation
    const mockCreatedUser = {
      id: 'user-new',
      ...newUserData,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    userService.createUser.mockResolvedValue(mockCreatedUser);

    // Submit form
    const submitButton = screen.getByRole('button', { name: /crear usuario/i });
    fireEvent.click(submitButton);

    // Verify user creation
    await waitFor(() => {
      expect(userService.createUser).toHaveBeenCalledWith(newUserData);
    });

    // Update user access level
    userService.getUsers.mockResolvedValue([...mockUsers, mockCreatedUser]);

    // Find edit button for the first user
    const editButtons = screen.getAllByRole('button', { name: /editar/i });
    fireEvent.click(editButtons[0]);

    // Change access level
    await waitFor(() => {
      expect(screen.getByDisplayValue('1')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/nivel de acceso/i), {
      target: { value: '2' },
    });

    // Mock access level update
    const mockUpdatedUser = {
      ...mockUsers[0],
      accessLevel: 2 as const,
    };

    userService.updateUserAccessLevel.mockResolvedValue(mockUpdatedUser);

    // Submit update
    const updateButton = screen.getByRole('button', {
      name: /actualizar usuario/i,
    });
    fireEvent.click(updateButton);

    // Verify access level update
    await waitFor(() => {
      expect(userService.updateUserAccessLevel).toHaveBeenCalledWith(
        'user-1',
        2
      );
    });

    // Assign areas to level 2 user
    const assignAreasButton = screen.getByRole('button', {
      name: /asignar áreas/i,
    });
    fireEvent.click(assignAreasButton);

    // Select areas
    await waitFor(() => {
      expect(screen.getByText('Maquillaje')).toBeInTheDocument();
      expect(screen.getByText('Peinados')).toBeInTheDocument();
    });

    const maquillajeCheckbox = screen.getByLabelText('Maquillaje');
    const peinadosCheckbox = screen.getByLabelText('Peinados');

    fireEvent.click(maquillajeCheckbox);
    fireEvent.click(peinadosCheckbox);

    // Mock area assignment
    userService.assignAreasToUser.mockResolvedValue(undefined);

    // Submit area assignment
    const assignButton = screen.getByRole('button', { name: /asignar/i });
    fireEvent.click(assignButton);

    // Verify area assignment
    await waitFor(() => {
      expect(userService.assignAreasToUser).toHaveBeenCalledWith('user-1', [
        'area-1',
        'area-2',
      ]);
    });

    // Delete user
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i });
    fireEvent.click(deleteButtons[1]); // Delete second user

    // Confirm deletion
    await waitFor(() => {
      expect(screen.getByText(/confirmar eliminación/i)).toBeInTheDocument();
    });

    // Mock user deletion
    userService.deleteUser.mockResolvedValue(undefined);

    const confirmDeleteButton = screen.getByRole('button', {
      name: /eliminar/i,
    });
    fireEvent.click(confirmDeleteButton);

    // Verify user deletion
    await waitFor(() => {
      expect(userService.deleteUser).toHaveBeenCalledWith('user-2');
    });

    // Verify success notifications
    expect(mockNotificationContext.showNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        message: expect.stringContaining('creado'),
      })
    );

    expect(mockNotificationContext.showNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        message: expect.stringContaining('actualizado'),
      })
    );

    expect(mockNotificationContext.showNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        message: expect.stringContaining('eliminado'),
      })
    );
  });

  it('should handle validation errors during user creation', async () => {
    renderApp();

    // Navigate to user management
    await waitFor(() => {
      expect(screen.getByText(/gestión de usuarios/i)).toBeInTheDocument();
    });

    const userManagementLink = screen.getByText(/gestión de usuarios/i);
    fireEvent.click(userManagementLink);

    // Create new user
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /crear usuario/i })
      ).toBeInTheDocument();
    });

    const createUserButton = screen.getByRole('button', {
      name: /crear usuario/i,
    });
    fireEvent.click(createUserButton);

    // Try to submit without filling required fields
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /crear usuario/i })
      ).toBeInTheDocument();
    });

    const submitButton = screen.getByRole('button', { name: /crear usuario/i });
    fireEvent.click(submitButton);

    // Check for validation errors
    await waitFor(() => {
      expect(screen.getByText(/email es requerido/i)).toBeInTheDocument();
      expect(screen.getByText(/nombre es requerido/i)).toBeInTheDocument();
      expect(screen.getByText(/google id es requerido/i)).toBeInTheDocument();
    });

    // Fill invalid email
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'invalid-email' },
    });

    fireEvent.blur(screen.getByLabelText(/email/i));

    await waitFor(() => {
      expect(
        screen.getByText(/formato de email inválido/i)
      ).toBeInTheDocument();
    });
  });

  it('should filter users by access level', async () => {
    const { userService } = require('../../services/user.service');

    renderApp();

    // Navigate to user management
    await waitFor(() => {
      expect(screen.getByText(/gestión de usuarios/i)).toBeInTheDocument();
    });

    const userManagementLink = screen.getByText(/gestión de usuarios/i);
    fireEvent.click(userManagementLink);

    // Wait for user list
    await waitFor(() => {
      expect(screen.getByText('Profesor García')).toBeInTheDocument();
      expect(screen.getByText('Supervisora López')).toBeInTheDocument();
    });

    // Filter by level 1 users
    const levelFilter = screen.getByLabelText(/filtrar por nivel/i);
    fireEvent.change(levelFilter, { target: { value: '1' } });

    // Mock filtered results
    userService.getUsersByAccessLevel.mockResolvedValue([mockUsers[0]]);

    await waitFor(() => {
      expect(screen.getByText('Profesor García')).toBeInTheDocument();
      expect(screen.queryByText('Supervisora López')).not.toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    const { userService } = require('../../services/user.service');

    // Mock API error
    userService.getUsers.mockRejectedValue(new Error('Network error'));

    renderApp();

    // Navigate to user management
    await waitFor(() => {
      expect(screen.getByText(/gestión de usuarios/i)).toBeInTheDocument();
    });

    const userManagementLink = screen.getByText(/gestión de usuarios/i);
    fireEvent.click(userManagementLink);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/error al cargar usuarios/i)).toBeInTheDocument();
    });
  });
});
