# Sistema de Gestión de Exámenes - MODERNA DALLAS

Sistema web para la gestión y evaluación de exámenes en las ocho áreas especializadas de MODERNA DALLAS, con control de acceso basado en tres niveles de usuario y autenticación con Google OAuth2.

## 🏗️ Arquitectura del Proyecto

```
instituto-belleza-app/
├── frontend/          # Aplicación React con TypeScript
├── backend/           # API REST con Node.js y Express
├── package.json       # Configuración del workspace
└── README.md
```

## 🚀 Tecnologías Utilizadas

### Frontend
- **React 18** con TypeScript
- **Vite** como bundler
- **Tailwind CSS** para estilos
- **React Router** para navegación
- **React Query** para manejo de estado del servidor
- **React Hook Form** para formularios
- **Zod** para validación

### Backend
- **Node.js** con Express y TypeScript
- **Prisma** como ORM
- **PostgreSQL** como base de datos
- **Passport.js** para autenticación OAuth2
- **JWT** para manejo de sesiones
- **Zod** para validación de datos

## 📋 Requisitos Previos

- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 13
- Cuenta de Google Cloud Platform (para OAuth2)

## 🛠️ Instalación y Configuración

### 1. Clonar el repositorio e instalar dependencias

```bash
# Instalar todas las dependencias
npm run install:all
```

### 2. Configurar variables de entorno

```bash
# Copiar el archivo de ejemplo
cp backend/.env.example backend/.env
```

Editar `backend/.env` con tus configuraciones:

```env
# Configuración del servidor
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Configuración de base de datos
DATABASE_URL="postgresql://username:password@localhost:5432/instituto_belleza?schema=public"

# Configuración JWT
JWT_SECRET=tu-clave-secreta-jwt-aqui
JWT_EXPIRES_IN=7d

# Configuración Google OAuth
GOOGLE_CLIENT_ID=tu-google-client-id
GOOGLE_CLIENT_SECRET=tu-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Configuración de sesión
SESSION_SECRET=tu-clave-secreta-sesion-aqui
```

### 3. Configurar la base de datos

```bash
cd backend

# Generar el cliente de Prisma
npm run db:generate

# Ejecutar migraciones
npm run db:migrate

# Poblar la base de datos con datos iniciales
npm run db:seed
```

### 4. Configurar Google OAuth2

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la API de Google+
4. Crea credenciales OAuth 2.0
5. Configura las URLs de redirección:
   - `http://localhost:5000/api/auth/google/callback` (desarrollo)

## 🚀 Ejecución del Proyecto

### Desarrollo (ambos servicios)
```bash
npm run dev
```

### Desarrollo individual
```bash
# Solo frontend (puerto 3000)
npm run dev:frontend

# Solo backend (puerto 5000)
npm run dev:backend
```

### Producción
```bash
# Construir ambos proyectos
npm run build

# Ejecutar backend en producción
cd backend && npm start
```

## 📁 Estructura de Directorios

### Frontend (`/frontend`)
```
src/
├── components/        # Componentes reutilizables
├── pages/            # Páginas de la aplicación
├── hooks/            # Custom hooks
├── services/         # Servicios para API calls
├── types/            # Definiciones de tipos TypeScript
├── utils/            # Utilidades y helpers
├── App.tsx           # Componente principal
└── main.tsx          # Punto de entrada
```

### Backend (`/backend`)
```
src/
├── controllers/      # Controladores de rutas
├── services/         # Lógica de negocio
├── middleware/       # Middleware personalizado
├── routes/           # Definición de rutas
├── types/            # Definiciones de tipos TypeScript
├── utils/            # Utilidades y helpers
├── config/           # Configuraciones
└── index.ts          # Punto de entrada del servidor
```

## 🎯 Funcionalidades Principales

### Niveles de Usuario
- **Nivel 1 (Profesores)**: Crear y evaluar exámenes
- **Nivel 2 (Supervisores)**: Ver exámenes de áreas asignadas
- **Nivel 3 (Directores)**: Acceso completo al sistema

### Áreas de Belleza
1. Tratamientos Capilares
2. Maquillaje
3. Peinados
4. Manicura
5. Barbería
6. Corte Dama
7. Permanentes
8. Colorimetría

### Características del Sistema
- Autenticación segura con Google OAuth2
- Formularios de examen dinámicos
- Cálculo automático de puntuaciones
- Barra de progreso en tiempo real
- Control de acceso granular
- Interfaz responsive

## 🧪 Testing y Calidad de Código

```bash
# Linting
npm run lint

# Formateo de código
npm run format

# Type checking
cd frontend && npm run type-check
cd backend && npm run type-check
```

## 📊 Base de Datos

### Herramientas de Prisma
```bash
cd backend

# Ver la base de datos en Prisma Studio
npm run db:studio

# Resetear la base de datos
npx prisma migrate reset

# Generar cliente después de cambios en schema
npm run db:generate
```

## 🔧 Scripts Disponibles

### Workspace (raíz)
- `npm run dev` - Ejecutar frontend y backend
- `npm run build` - Construir ambos proyectos
- `npm run lint` - Linting de ambos proyectos
- `npm run format` - Formatear código de ambos proyectos

### Frontend
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Construir para producción
- `npm run preview` - Vista previa de build
- `npm run lint` - ESLint
- `npm run format` - Prettier

### Backend
- `npm run dev` - Servidor de desarrollo con watch
- `npm run build` - Compilar TypeScript
- `npm run start` - Ejecutar versión compilada
- `npm run db:*` - Comandos de base de datos

## 🚀 Deployment

### Variables de Entorno para Producción
Asegúrate de configurar todas las variables de entorno en tu plataforma de deployment:

- `DATABASE_URL`
- `JWT_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `SESSION_SECRET`
- `FRONTEND_URL`

### Consideraciones de Seguridad
- Usar HTTPS en producción
- Configurar CORS apropiadamente
- Usar variables de entorno seguras
- Implementar rate limiting
- Configurar logs de seguridad

## 📝 Licencia

Este proyecto es privado y está destinado exclusivamente para MODERNA DALLAS.

## 🤝 Contribución

Para contribuir al proyecto:

1. Crear una rama feature desde main
2. Realizar cambios siguiendo las convenciones de código
3. Ejecutar tests y linting
4. Crear pull request con descripción detallada

## 📞 Soporte

Para soporte técnico o preguntas sobre el sistema, contactar al equipo de desarrollo.