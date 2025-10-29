# User Management Implementation

## Overview

This document describes the implementation of the user management system for the Instituto de Belleza examination management application. The implementation includes complete CRUD operations, permission validation, and area assignment functionality.

## Components Implemented

### 1. User Service (`src/services/user.service.ts`)

The `UserService` class provides comprehensive user management functionality:

#### Core Methods:
- **createUser()**: Creates new users with permission validation
- **updateUser()**: Updates user information with conflict checking
- **updateUserAccessLevel()**: Changes user access levels with automatic area cleanup
- **deleteUser()**: Removes users with exam dependency validation
- **assignAreasToUser()**: Assigns beauty areas to level 2 users
- **getUserById()**: Retrieves user with area assignments
- **getUsers()**: Lists users with filtering and permission-based access
- **getUsersByAccessLevel()**: Filters users by access level
- **toggleUserStatus()**: Activates/deactivates users
- **getUserPermissions()**: Returns permission matrix for access levels

#### Permission System:
- **Level 1 (Profesor evaluador)**: Cannot manage users
- **Level 2 (Supervisor de área)**: Can view users in their assigned areas
- **Level 3 (Director)**: Full user management access

### 2. User Controller (`src/controllers/user.controller.ts`)

HTTP request handlers for all user management endpoints:

#### Endpoints:
- `POST /api/users` - Create user (Level 3 only)
- `GET /api/users` - List users with filtering (Level 2+)
- `GET /api/users/:id` - Get user by ID (Level 2+)
- `PUT /api/users/:id` - Update user (Level 3 only)
- `PATCH /api/users/:id/access-level` - Update access level (Level 3 only)
- `PATCH /api/users/:id/toggle-status` - Toggle active status (Level 3 only)
- `POST /api/users/:id/assign-areas` - Assign areas (Level 3 only)
- `DELETE /api/users/:id` - Delete user (Level 3 only)
- `GET /api/users/by-level/:level` - Get users by level (Level 2+)
- `GET /api/users/permissions` - Get current user permissions

### 3. User Routes (`src/routes/user.routes.ts`)

Express router configuration with:
- Authentication middleware on all routes
- Permission-based access control
- Input validation middleware
- Proper HTTP method mapping

### 4. Validation Middleware (`src/middleware/validation.middleware.ts`)

Input validation for:
- User creation data
- User update data
- Access level updates
- Area assignments
- URL parameters
- Status toggles

### 5. Type Definitions (`src/types/user.ts`)

TypeScript interfaces for:
- Data Transfer Objects (DTOs)
- User with areas relationship
- Filter parameters
- Permission matrices
- API responses

## Key Features

### Permission Validation
- All operations validate user access levels
- Level 2 users have restricted access to their assigned areas
- Level 3 users have full administrative access
- Proper error messages for insufficient permissions

### Data Integrity
- Email uniqueness validation
- Google ID conflict checking
- Area assignment validation
- Exam dependency checking before deletion
- Automatic cleanup of area assignments when changing access levels

### Area Assignment Logic
- Only Level 2 users can have area assignments
- Automatic removal of assignments when changing to/from Level 2
- Validation that assigned areas exist and are active
- Bulk assignment with transaction safety

### Error Handling
- Comprehensive error messages
- Proper HTTP status codes
- Input validation with detailed feedback
- Database constraint violation handling

## Security Considerations

### Access Control
- JWT token authentication required for all endpoints
- Role-based access control (RBAC) implementation
- Resource ownership validation for Level 1 users
- Area-based access restrictions for Level 2 users

### Data Validation
- Input sanitization and validation
- SQL injection prevention through Prisma ORM
- Type safety with TypeScript
- Parameter validation middleware

## Database Schema Integration

### User Model
```sql
model User {
  id          String   @id @default(cuid())
  email       String   @unique
  name        String
  googleId    String   @unique
  accessLevel Int      @db.SmallInt
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  createdExams     Exam[]
  areaAssignments  UserAreaAssignment[]
}
```

### Area Assignment Model
```sql
model UserAreaAssignment {
  id         String   @id @default(cuid())
  userId     String
  areaId     String
  assignedAt DateTime @default(now())
  
  user User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  area BeautyArea @relation(fields: [areaId], references: [id], onDelete: Cascade)
  
  @@unique([userId, areaId])
}
```

## API Usage Examples

### Create User (Level 3 only)
```bash
POST /api/users
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "email": "supervisor@instituto.com",
  "name": "María González",
  "googleId": "google-id-123",
  "accessLevel": 2
}
```

### Assign Areas to User (Level 3 only)
```bash
POST /api/users/user-id/assign-areas
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "areaIds": ["area-id-1", "area-id-2"]
}
```

### Get Users with Filtering (Level 2+)
```bash
GET /api/users?accessLevel=2&isActive=true&search=maria
Authorization: Bearer <jwt_token>
```

## Testing

A comprehensive test suite is available in `src/scripts/test-user-management.ts` that validates:
- User creation and validation
- Permission enforcement
- Area assignment functionality
- Access level changes
- Data integrity constraints
- Error handling scenarios

## Requirements Compliance

This implementation satisfies the following requirements:

### Requirement 1.3
✅ **THE Sistema SHALL permitir al Usuario Nivel 3 modificar los niveles de acceso de otros usuarios**
- Implemented in `updateUserAccessLevel()` method with Level 3 permission validation

### Requirement 1.4
✅ **THE Sistema SHALL permitir al Usuario Nivel 3 añadir nuevos usuarios al sistema**
- Implemented in `createUser()` method with Level 3 permission validation

### Requirement 1.5
✅ **THE Sistema SHALL permitir al Usuario Nivel 3 eliminar usuarios existentes del sistema**
- Implemented in `deleteUser()` method with Level 3 permission validation and exam dependency checking

### Requirement 2.1
✅ **WHEN un Usuario Nivel 2 inicia sesión, THE Sistema SHALL mostrar únicamente las áreas de belleza asignadas a ese usuario**
- Implemented in area-based filtering logic in `getUsers()` method

### Requirement 2.3
✅ **THE Sistema SHALL restringir el acceso del Usuario Nivel 2 a áreas no asignadas**
- Implemented through area assignment validation and permission checking

## Integration Points

### Authentication System
- Integrates with existing JWT authentication
- Uses `AuthService.hasRequiredAccessLevel()` for permission validation
- Extends existing auth middleware patterns

### Database Layer
- Uses existing Prisma client configuration
- Follows established database connection patterns
- Maintains referential integrity with existing models

### API Structure
- Follows existing route organization patterns
- Uses consistent error response formats
- Integrates with existing middleware stack

## Next Steps

The user management system is now ready for integration with:
1. Beauty area management (Task 5)
2. Exam management system (Task 6)
3. Frontend user interfaces (Tasks 7-11)

All endpoints are documented and tested, providing a solid foundation for the remaining system components.