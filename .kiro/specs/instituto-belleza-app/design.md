# Documento de Diseño - Sistema de Gestión de Exámenes Instituto de Belleza

## Visión General

El Sistema de Gestión de Exámenes es una aplicación web moderna que utiliza una arquitectura de tres capas (presentación, lógica de negocio, y datos) con autenticación OAuth2 de Google. El sistema está diseñado para ser escalable, seguro y fácil de mantener, con una interfaz de usuario intuitiva que se adapta a los diferentes niveles de acceso.

## Arquitectura

### Arquitectura General
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Base de       │
│   (React/Vue)   │◄──►│   (Node.js/     │◄──►│   Datos         │
│                 │    │    Express)     │    │   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │              ┌─────────────────┐
         └──────────────►│  Google OAuth2  │
                        │   Service       │
                        └─────────────────┘
```

### Stack Tecnológico Recomendado
- **Frontend**: React.js con TypeScript para type safety
- **Backend**: Node.js con Express.js y TypeScript
- **Base de Datos**: PostgreSQL para integridad referencial
- **Autenticación**: Google OAuth2 con Passport.js
- **ORM**: Prisma para manejo de base de datos
- **Validación**: Joi o Zod para validación de datos
- **Testing**: Jest para pruebas unitarias

## Componentes e Interfaces

### 1. Sistema de Autenticación
```typescript
interface AuthService {
  authenticateWithGoogle(token: string): Promise<User>
  validateSession(sessionId: string): Promise<boolean>
  logout(sessionId: string): Promise<void>
}

interface User {
  id: string
  email: string
  name: string
  accessLevel: 1 | 2 | 3
  assignedAreas?: string[]
  createdAt: Date
  updatedAt: Date
}
```

### 2. Gestión de Usuarios
```typescript
interface UserService {
  createUser(userData: CreateUserDto): Promise<User>
  updateUserAccessLevel(userId: string, newLevel: 1 | 2 | 3): Promise<User>
  assignAreasToUser(userId: string, areaIds: string[]): Promise<User>
  deleteUser(userId: string): Promise<void>
  getUsersByAccessLevel(level: 1 | 2 | 3): Promise<User[]>
}
```

### 3. Gestión de Áreas de Belleza
```typescript
interface BeautyArea {
  id: string
  name: string
  description: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface AreaService {
  createArea(areaData: CreateAreaDto): Promise<BeautyArea>
  updateArea(areaId: string, updateData: UpdateAreaDto): Promise<BeautyArea>
  deleteArea(areaId: string): Promise<void>
  getActiveAreas(): Promise<BeautyArea[]>
  getAreasByUser(userId: string): Promise<BeautyArea[]>
}
```

### 4. Sistema de Exámenes
```typescript
interface Exam {
  id: string
  studentName: string
  studentId: string
  areaId: string
  createdBy: string
  status: 'draft' | 'completed' | 'finalized'
  totalScore: number
  maxScore: number
  observations: string
  createdAt: Date
  completedAt?: Date
}

interface ExamQuestion {
  id: string
  examId: string
  questionText: string
  questionType: 'theoretical' | 'practical'
  maxPoints: number
  assignedPoints?: number
  order: number
}

interface ExamService {
  createExam(examData: CreateExamDto): Promise<Exam>
  updateExamScore(examId: string, questionId: string, points: number): Promise<void>
  finalizeExam(examId: string, observations: string): Promise<Exam>
  getExamsByCreator(userId: string): Promise<Exam[]>
  getExamsByArea(areaId: string): Promise<Exam[]>
  getAllExams(): Promise<Exam[]>
}
```

## Modelos de Datos

### Esquema de Base de Datos

```sql
-- Tabla de usuarios
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  google_id VARCHAR(255) UNIQUE NOT NULL,
  access_level INTEGER CHECK (access_level IN (1, 2, 3)) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de áreas de belleza
CREATE TABLE beauty_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de asignación de áreas a usuarios (para nivel 2)
CREATE TABLE user_area_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  area_id UUID REFERENCES beauty_areas(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, area_id)
);

-- Tabla de exámenes
CREATE TABLE exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name VARCHAR(255) NOT NULL,
  student_id VARCHAR(100) NOT NULL,
  area_id UUID REFERENCES beauty_areas(id) ON DELETE RESTRICT,
  created_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(20) CHECK (status IN ('draft', 'completed', 'finalized')) DEFAULT 'draft',
  total_score DECIMAL(5,2) DEFAULT 0,
  max_score DECIMAL(5,2) DEFAULT 0,
  observations TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  finalized_at TIMESTAMP
);

-- Tabla de preguntas de examen
CREATE TABLE exam_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(20) CHECK (question_type IN ('theoretical', 'practical')) NOT NULL,
  max_points DECIMAL(4,2) NOT NULL,
  assigned_points DECIMAL(4,2),
  question_order INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización
CREATE INDEX idx_users_access_level ON users(access_level);
CREATE INDEX idx_exams_created_by ON exams(created_by);
CREATE INDEX idx_exams_area_id ON exams(area_id);
CREATE INDEX idx_exams_status ON exams(status);
CREATE INDEX idx_exam_questions_exam_id ON exam_questions(exam_id);
```

## Manejo de Errores

### Estrategia de Manejo de Errores
1. **Validación de Entrada**: Validar todos los datos de entrada en el frontend y backend
2. **Errores de Autenticación**: Redirigir a login cuando la sesión expire
3. **Errores de Autorización**: Mostrar mensajes claros cuando el usuario no tenga permisos
4. **Errores de Base de Datos**: Logging detallado y mensajes genéricos al usuario
5. **Errores de Red**: Retry automático y notificaciones de conectividad

### Códigos de Error Estándar
```typescript
enum ErrorCodes {
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  EXAM_ALREADY_FINALIZED = 'EXAM_ALREADY_FINALIZED',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS'
}
```

## Estrategia de Testing

### Niveles de Testing
1. **Pruebas Unitarias**: Servicios individuales y funciones de utilidad
2. **Pruebas de Integración**: APIs y interacciones con base de datos
3. **Pruebas End-to-End**: Flujos completos de usuario
4. **Pruebas de Seguridad**: Validación de permisos y autenticación

### Casos de Prueba Críticos
- Autenticación y autorización por nivel de usuario
- Creación y finalización de exámenes
- Cálculo correcto de puntuaciones
- Restricciones de acceso según nivel de usuario
- Gestión dinámica de áreas de belleza

## Consideraciones de Seguridad

### Medidas de Seguridad Implementadas
1. **Autenticación OAuth2**: Delegación segura a Google
2. **Autorización Basada en Roles**: Verificación en cada endpoint
3. **Validación de Entrada**: Sanitización de todos los datos
4. **Sesiones Seguras**: Tokens JWT con expiración
5. **HTTPS Obligatorio**: Encriptación en tránsito
6. **Auditoría**: Logging de acciones críticas

### Control de Acceso por Nivel
```typescript
// Middleware de autorización
const requireAccessLevel = (minLevel: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user.accessLevel < minLevel) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Ejemplo de uso en rutas
app.delete('/api/users/:id', requireAccessLevel(3), deleteUser);
app.post('/api/areas', requireAccessLevel(3), createArea);
app.get('/api/exams/area/:areaId', requireAccessLevel(2), getExamsByArea);
```

## Interfaz de Usuario

### Componentes Principales
1. **Dashboard**: Vista principal según nivel de acceso
2. **Formulario de Examen**: Interfaz intuitiva para evaluación
3. **Gestión de Usuarios**: Panel administrativo (Nivel 3)
4. **Gestión de Áreas**: Configuración de áreas (Nivel 3)
5. **Reportes**: Visualización de estadísticas por área

### Diseño Responsivo
- Mobile-first approach para tablets y dispositivos móviles
- Navegación adaptativa según nivel de usuario
- Formularios optimizados para entrada rápida de datos
- Indicadores visuales claros para el progreso de exámenes

### Experiencia de Usuario
- Barra de progreso en tiempo real durante evaluación
- Autoguardado de puntuaciones para prevenir pérdida de datos
- Confirmaciones claras antes de acciones irreversibles
- Notificaciones push para cambios importantes