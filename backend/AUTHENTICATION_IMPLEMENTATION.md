# Authentication System Implementation

## Overview

This document describes the complete Google OAuth2 authentication system implemented for the Instituto de Belleza exam management system. The system provides secure authentication and authorization with three levels of access control.

## Features Implemented

### ✅ Google OAuth2 Authentication
- **Configuration**: Complete Google OAuth2 setup with Passport.js
- **Strategy**: Google OAuth2 strategy for secure login
- **Profile Processing**: Automatic user creation/update from Google profiles
- **Session Management**: Secure session handling with JWT tokens

### ✅ JWT Token System
- **Generation**: Secure JWT token creation with user payload
- **Verification**: Token validation middleware
- **Expiration**: Configurable token expiration (default: 7 days)
- **Security**: Uses strong secret keys from environment variables

### ✅ Authorization Middleware
- **Access Levels**: Three-tier access control (1, 2, 3)
- **Area Access**: Level 2 users restricted to assigned areas
- **Resource Ownership**: Level 1 users can only access their own resources
- **Flexible Permissions**: Middleware functions for different authorization needs

### ✅ Authentication Routes
- **Login Flow**: `/api/auth/google` - Initiate Google OAuth
- **Callback**: `/api/auth/google/callback` - Handle OAuth response
- **Verification**: `/api/auth/verify` - Verify JWT tokens
- **User Info**: `/api/auth/me` - Get current user data
- **Logout**: `/api/auth/logout` - Logout endpoint
- **Status**: `/api/auth/status` - Check authentication status

## File Structure

```
backend/src/
├── config/
│   ├── auth.ts              # Authentication configuration
│   └── passport.ts          # Passport.js strategies
├── middleware/
│   └── auth.middleware.ts   # Authentication & authorization middleware
├── routes/
│   └── auth.routes.ts       # Authentication endpoints
├── services/
│   └── auth.service.ts      # Authentication business logic
├── types/
│   └── auth.ts              # TypeScript interfaces
└── scripts/
    └── test-auth.ts         # Authentication testing script
```

## Environment Variables Required

Add these to your `.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Session Configuration
SESSION_SECRET=your-session-secret-key-here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## Access Level System

### Level 1 - Profesor Evaluador (Teacher/Evaluator)
- **Permissions**: 
  - Create exam records for students
  - Edit only their own exam records
  - View only their own exam records
  - Cannot access other users' exams
- **Restrictions**: 
  - Cannot manage users
  - Cannot manage areas
  - Limited to own resources

### Level 2 - Supervisor de Área (Area Supervisor)
- **Permissions**:
  - View all exams in assigned areas
  - Access statistics for assigned areas
  - Monitor student progress in their areas
- **Restrictions**:
  - Cannot access non-assigned areas
  - Cannot manage users
  - Cannot create/edit areas

### Level 3 - Director (Director/Administrator)
- **Permissions**:
  - Full system access
  - Manage all users (create, edit, delete)
  - Manage all areas (create, edit, delete)
  - View all exams and statistics
  - Assign areas to Level 2 users
- **Restrictions**: None

## Usage Examples

### Protecting Routes with Authentication

```typescript
import { authenticateJWT, requireAccessLevel } from '../middleware/auth.middleware'

// Require authentication
router.get('/protected', authenticateJWT, (req, res) => {
  res.json({ user: req.user })
})

// Require specific access level
router.post('/admin-only', authenticateJWT, requireAccessLevel(3), (req, res) => {
  // Only Level 3 users can access
})

// Require area access for Level 2 users
router.get('/area/:areaId', authenticateJWT, requireAreaAccess(), (req, res) => {
  // Level 2 users need area assignment, Level 3 always allowed
})
```

### Frontend Authentication Flow

```typescript
// 1. Redirect to Google OAuth
window.location.href = 'http://localhost:5000/api/auth/google'

// 2. Handle callback (frontend route)
const urlParams = new URLSearchParams(window.location.search)
const token = urlParams.get('token')
if (token) {
  localStorage.setItem('authToken', token)
}

// 3. Use token in API requests
const response = await fetch('/api/protected', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

## Security Features

### ✅ Token Security
- Strong JWT secrets from environment variables
- Configurable token expiration
- Secure token transmission via Authorization header

### ✅ Session Security
- HTTP-only cookies in production
- Secure session configuration
- CSRF protection ready

### ✅ Access Control
- Role-based access control (RBAC)
- Resource-level permissions
- Area-based restrictions for supervisors

### ✅ Input Validation
- Google profile validation
- Token verification with error handling
- User existence and status checks

## Testing

Run the authentication test script:

```bash
npm run test:auth
# or
tsx src/scripts/test-auth.ts
```

The test validates:
- JWT token generation and verification
- Access level validation logic
- Google profile processing
- Authentication middleware functionality

## Integration with Frontend

The authentication system is designed to work with a React frontend:

1. **Login**: Redirect to `/api/auth/google`
2. **Callback**: Handle redirect to `/auth/callback?token=...`
3. **Storage**: Store JWT token in localStorage or secure cookie
4. **Requests**: Include token in Authorization header
5. **Logout**: Remove token from storage

## Database Integration

The system integrates with the Prisma User model:

```prisma
model User {
  id          String   @id @default(cuid())
  email       String   @unique
  name        String
  googleId    String   @unique
  accessLevel Int      // 1, 2, or 3
  isActive    Boolean  @default(true)
  // ... other fields
}
```

## Error Handling

Comprehensive error handling for:
- Invalid or expired tokens
- Insufficient permissions
- Missing Google profile data
- Database connection issues
- OAuth callback failures

## Next Steps

After installing dependencies (`npm install`), the authentication system is ready to use. Make sure to:

1. Set up Google OAuth2 credentials in Google Cloud Console
2. Configure environment variables
3. Test the authentication flow
4. Integrate with frontend components

## Requirements Satisfied

This implementation satisfies all authentication requirements:

- ✅ **4.1**: Google OAuth2 authentication for all users
- ✅ **4.2**: Redirect unauthenticated users to Google login
- ✅ **4.3**: Create/update user profiles on successful authentication
- ✅ **4.4**: Assign appropriate access levels based on user configuration
- ✅ **4.5**: Maintain user sessions during active use