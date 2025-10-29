import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { UserForm } from '../../components/UserForm';
import { NotificationContext } from '../../contexts/NotificationContext';

// Mock the user service
vi.mock('../../services/user.service', () => ({
  userService: {
    createUser: vi.fn(),
    updateUserAccessLevel: vi.fn(),
  },
}));

const mockNotificationContext = {
  showNotification: vi.fn(),
  notifications: [],
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <NotificationContext.Provider value={mockNotificationContext}>
      {component}
    </NotificationContext.Provider>
  );
};

describe('UserForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render user creation form', () => {
    renderWithProviders(<UserForm onClose={vi.fn()} />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/google id/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/nivel de acceso/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /crear usuario/i })
    ).toBeInTheDocument();
  });

  it('should render user edit form when user is provided', () => {
    const existingUser = {
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      googleId: 'google-123',
      accessLevel: 2 as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    renderWithProviders(<UserForm user={existingUser} onClose={vi.fn()} />);

    expect(screen.getByDisplayValue('Test User')).toBeInTheDocument();
    expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /actualizar usuario/i })
    ).toBeInTheDocument();
  });

  it('should validate required fields', async () => {
    renderWithProviders(<UserForm onClose={vi.fn()} />);

    const submitButton = screen.getByRole('button', { name: /crear usuario/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/email es requerido/i)).toBeInTheDocument();
      expect(screen.getByText(/nombre es requerido/i)).toBeInTheDocument();
      expect(screen.getByText(/google id es requerido/i)).toBeInTheDocument();
    });
  });

  it('should validate email format', async () => {
    renderWithProviders(<UserForm onClose={vi.fn()} />);

    const emailInput = screen.getByLabelText(/email/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.blur(emailInput);

    await waitFor(() => {
      expect(
        screen.getByText(/formato de email inválido/i)
      ).toBeInTheDocument();
    });
  });

  it('should create user successfully', async () => {
    const { userService } = await import('../../services/user.service');
    const mockCreateUser = vi.mocked(userService.createUser);

    const mockCreatedUser = {
      id: 'user-456',
      name: 'New User',
      email: 'newuser@example.com',
      googleId: 'google-456',
      accessLevel: 1 as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockCreateUser.mockResolvedValue(mockCreatedUser);

    const onClose = vi.fn();
    renderWithProviders(<UserForm onClose={onClose} />);

    // Fill form
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'newuser@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: 'New User' },
    });
    fireEvent.change(screen.getByLabelText(/google id/i), {
      target: { value: 'google-456' },
    });
    fireEvent.change(screen.getByLabelText(/nivel de acceso/i), {
      target: { value: '1' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /crear usuario/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreateUser).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        name: 'New User',
        googleId: 'google-456',
        accessLevel: 1,
      });
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('should update user access level successfully', async () => {
    const { userService } = await import('../../services/user.service');
    const mockUpdateAccessLevel = vi.mocked(userService.updateUserAccessLevel);

    const existingUser = {
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      googleId: 'google-123',
      accessLevel: 2 as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockUpdatedUser = {
      ...existingUser,
      accessLevel: 3 as const,
    };

    mockUpdateAccessLevel.mockResolvedValue(mockUpdatedUser);

    const onClose = vi.fn();
    renderWithProviders(<UserForm user={existingUser} onClose={onClose} />);

    // Change access level
    fireEvent.change(screen.getByLabelText(/nivel de acceso/i), {
      target: { value: '3' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', {
      name: /actualizar usuario/i,
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateAccessLevel).toHaveBeenCalledWith('user-123', 3);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('should handle creation error', async () => {
    const { userService } = await import('../../services/user.service');
    const mockCreateUser = vi.mocked(userService.createUser);

    mockCreateUser.mockRejectedValue(new Error('User already exists'));

    renderWithProviders(<UserForm onClose={vi.fn()} />);

    // Fill form
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'existing@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: 'Existing User' },
    });
    fireEvent.change(screen.getByLabelText(/google id/i), {
      target: { value: 'google-existing' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /crear usuario/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockNotificationContext.showNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          message: expect.stringContaining('error'),
        })
      );
    });
  });

  it('should disable form during submission', async () => {
    const { userService } = await import('../../services/user.service');
    const mockCreateUser = vi.mocked(userService.createUser);

    // Mock a delayed response
    mockCreateUser.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    renderWithProviders(<UserForm onClose={vi.fn()} />);

    // Fill form
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByLabelText(/google id/i), {
      target: { value: 'google-test' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /crear usuario/i });
    fireEvent.click(submitButton);

    // Check that form is disabled during submission
    expect(submitButton).toBeDisabled();
    expect(screen.getByLabelText(/email/i)).toBeDisabled();
  });

  it('should show access level descriptions', () => {
    renderWithProviders(<UserForm onClose={vi.fn()} />);

    const accessLevelSelect = screen.getByLabelText(/nivel de acceso/i);

    // Check that all access level options are present
    expect(
      screen.getByRole('option', { name: /nivel 1.*profesor/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /nivel 2.*supervisor/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /nivel 3.*director/i })
    ).toBeInTheDocument();
  });
});
