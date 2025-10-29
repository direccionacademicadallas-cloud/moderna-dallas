# Frontend Authentication Implementation

## Overview

This document describes the implementation of the authentication system for the Instituto de Belleza frontend application. The system implements Google OAuth2 authentication with role-based access control.

## Architecture

### Components Structure

```
src/
├── components/
│   ├── LoginButton.tsx          # Google OAuth login button
│   ├── ProtectedRoute.tsx       # Route protection component
│   ├── Navigation.tsx           # Adaptive navigation based on user level
│   └── Layout.tsx              # Main layout wrapper
├── contexts/
│   └── AuthContext.tsx         # Authentication state management
├── hooks/
│   └── useAuth.ts              # Custom authentication hooks
├── pages/
│   ├── LoginPage.tsx           # Login page with Google OAuth
│   ├── AuthCallbackPage.tsx    # OAuth callback handler
│   └── DashboardPage.tsx       # Main dashboard
├── services/
│   └── auth.service.ts         # Authentication API service
├── types/
│   └── auth.ts                 # TypeScript interfaces
└── constants/
    └── auth.ts                 # Authentication constants
```

## Key Features

### 1. Google OAuth2 Integration
- **LoginButton**: Redirects to Google OAuth endpoint
- **AuthCallbackPage**: Handles OAuth callback and token processing
- **Automatic token management**: Stores JWT tokens in localStorage

### 2. Role-Based Access Control
- **Level 1 (Teacher)**: Can create and manage own exams
- **Level 2 (Supervisor)**: Can view exams from assigned areas
- **Level 3 (Director)**: Full system access

### 3. Protected Routes
- **ProtectedRoute component**: Wraps routes requiring authentication
- **Access level validation**: Checks user permissions before rendering
- **Fallback handling**: Shows appropriate error messages for insufficient permissions

### 4. Adaptive Navigation
- **Dynamic menu items**: Shows/hides options based on user level
- **User information display**: Shows current user details and access level
- **Responsive design**: Works on desktop and mobile devices

## Authentication Flow

### 1. Login Process
```
User clicks "Login with Google" 
→ Redirect to /api/auth/google 
→ Google OAuth consent 
→ Callback to /api/auth/google/callback 
→ Backend generates JWT token 
→ Redirect to /auth/callback?token=xxx 
→ Frontend processes token 
→ Store token and user data 
→ Redirect to dashboard
```

### 2. Token Management
- **Storage**: JWT tokens stored in localStorage
- **Automatic inclusion**: Axios interceptor adds token to requests
- **Expiration handling**: Automatic logout on 401 responses
- **Refresh capability**: Can refresh user data from server

### 3. Route Protection
```
User navigates to protected route 
→ ProtectedRoute checks authentication 
→ If not authenticated: redirect to login 
→ If authenticated but insufficient level: show access denied 
→ If authorized: render component
```

## Components Documentation

### AuthContext
Provides global authentication state using React Context and useReducer.

**State:**
- `user`: Current user object or null
- `token`: JWT token or null
- `isAuthenticated`: Boolean authentication status
- `isLoading`: Loading state for async operations
- `error`: Error message if any

**Methods:**
- `login(token)`: Process login with JWT token
- `logout()`: Clear authentication and redirect
- `refreshUser()`: Fetch fresh user data
- `clearError()`: Clear error state

### ProtectedRoute
Wrapper component for routes requiring authentication or specific access levels.

**Props:**
- `children`: Components to render if authorized
- `requiredLevel`: Minimum access level (1, 2, or 3)
- `allowedLevels`: Array of allowed access levels
- `fallback`: Custom component for access denied

### Navigation
Adaptive navigation component that shows different menu items based on user permissions.

**Features:**
- Desktop sidebar and mobile hamburger menu
- User information display
- Dynamic menu items based on access level
- Logout functionality

### AuthService
Singleton service class for authentication API calls.

**Methods:**
- `setToken(token)`: Store authentication token
- `getToken()`: Retrieve current token
- `clearToken()`: Remove token from storage
- `verifyToken(token)`: Validate token with server
- `getCurrentUser()`: Fetch current user data
- `logout()`: Server-side logout
- `getGoogleAuthUrl()`: Get Google OAuth URL

## Usage Examples

### Basic Route Protection
```tsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

### Level-Based Protection
```tsx
<Route
  path="/admin"
  element={
    <ProtectedRoute requiredLevel={3}>
      <AdminPage />
    </ProtectedRoute>
  }
/>
```

### Multiple Level Access
```tsx
<Route
  path="/supervision"
  element={
    <ProtectedRoute allowedLevels={[2, 3]}>
      <SupervisionPage />
    </ProtectedRoute>
  }
/>
```

### Using Authentication Hooks
```tsx
function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth()
  const hasAdminAccess = useAccessLevel(3)
  const canSupervise = useAllowedLevels([2, 3])
  const userLabel = useUserLevelLabel()

  // Component logic...
}
```

## Environment Configuration

### Required Environment Variables
```env
# API Configuration
VITE_API_URL=http://localhost:5000/api
```

### Backend Dependencies
The frontend authentication depends on these backend endpoints:
- `GET /api/auth/google` - Initiate OAuth
- `GET /api/auth/google/callback` - OAuth callback
- `POST /api/auth/verify` - Token verification
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout
- `GET /api/auth/status` - Check auth status

## Security Considerations

### Token Security
- JWT tokens stored in localStorage (consider httpOnly cookies for production)
- Automatic token inclusion in API requests
- Token cleared on logout or authentication errors

### Route Security
- All protected routes require valid authentication
- Access level validation on both frontend and backend
- Graceful handling of insufficient permissions

### Error Handling
- Network errors handled gracefully
- Authentication errors trigger automatic logout
- User-friendly error messages
- Fallback UI for access denied scenarios

## Testing Considerations

### Unit Tests
- AuthContext reducer logic
- AuthService methods
- ProtectedRoute access control
- Navigation menu filtering

### Integration Tests
- Login flow end-to-end
- Route protection behavior
- Token refresh scenarios
- Logout functionality

### Manual Testing
- Test all access levels (1, 2, 3)
- Verify route restrictions
- Check navigation adaptation
- Test mobile responsiveness

## Future Enhancements

### Security Improvements
- Implement refresh token rotation
- Add session timeout warnings
- Consider httpOnly cookie storage
- Add CSRF protection

### User Experience
- Remember last visited page
- Add loading states for better UX
- Implement offline detection
- Add keyboard navigation support

### Monitoring
- Add authentication analytics
- Track failed login attempts
- Monitor token expiration patterns
- Log security events