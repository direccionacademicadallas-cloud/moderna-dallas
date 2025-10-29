# 🚀 Guía de Inicio Rápido - MODERNA DALLAS

## Requisitos Previos

- **Node.js 18+** y **npm 9+**
- **PostgreSQL 15+**
- **Git** (opcional)

## 🔧 Configuración Inicial

### 1. Verificar Configuración
```bash
node scripts/setup-local-dev.js
```

### 2. Instalar Dependencias
```bash
# Instalar dependencias del proyecto principal
npm install

# Instalar dependencias del backend
cd backend
npm install

# Instalar dependencias del frontend
cd ../frontend
npm install
cd ..
```

### 3. Configurar Base de Datos

#### Opción A: PostgreSQL Local
```bash
# Crear base de datos
createdb instituto_belleza_dev

# Configurar en backend/.env
DATABASE_URL="postgresql://tu_usuario:tu_password@localhost:5432/instituto_belleza_dev?schema=public"
```

#### Opción B: PostgreSQL con Docker
```bash
# Ejecutar PostgreSQL en Docker
docker run --name postgres-instituto \
  -e POSTGRES_DB=instituto_belleza_dev \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15-alpine

# Usar en backend/.env
DATABASE_URL="postgresql://postgres:password@localhost:5432/instituto_belleza_dev?schema=public"
```

### 4. Configurar Variables de Entorno

Editar `backend/.env`:
```env
# Actualizar con tus credenciales de base de datos
DATABASE_URL="postgresql://tu_usuario:tu_password@localhost:5432/instituto_belleza_dev?schema=public"

# Para OAuth de Google (opcional)
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
```

### 5. Inicializar Base de Datos
```bash
cd backend

# Generar cliente Prisma
npx prisma generate

# Aplicar migraciones
npx prisma db push

# Poblar con datos de ejemplo
npx prisma db seed
```

## 🚀 Ejecutar la Aplicación

### Método 1: Desarrollo Concurrente (Recomendado)
```bash
# Desde la raíz del proyecto
npm run dev
```
Esto ejecuta tanto el backend como el frontend simultáneamente.

### Método 2: Terminales Separadas
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend (nueva terminal)
cd frontend
npm run dev
```

## 🌐 Acceder a la Aplicación

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health
- **Métricas**: http://localhost:5000/api/metrics
- **Base de Datos (Prisma Studio)**: `npx prisma studio` (desde backend/)

## 🧪 Probar la Configuración

```bash
# Verificar que todo esté funcionando
node scripts/test-local-setup.js

# Ejecutar todas las pruebas
npm test
```

## 👤 Usuarios de Prueba

Después de ejecutar `npx prisma db seed`, tendrás estos usuarios:

### Administrador
- **Email**: admin@instituto.com
- **Rol**: ADMIN
- **Acceso**: Todas las funcionalidades

### Supervisor
- **Email**: supervisor@instituto.com
- **Rol**: SUPERVISOR
- **Acceso**: Supervisión de exámenes

### Instructor
- **Email**: instructor@instituto.com
- **Rol**: INSTRUCTOR
- **Acceso**: Creación y gestión de exámenes

## 🔧 Funcionalidades Principales

### 1. Autenticación
- Login con Google OAuth
- Gestión de sesiones
- Control de roles y permisos

### 2. Gestión de Usuarios
- Crear, editar, eliminar usuarios
- Asignar roles y áreas
- Gestión de permisos

### 3. Gestión de Áreas
- Crear y gestionar áreas de estudio
- Asignar usuarios a áreas
- Control de acceso por área

### 4. Sistema de Exámenes
- Crear exámenes con preguntas
- Asignar exámenes a estudiantes
- Calificación automática y manual

### 5. Supervisión
- Dashboard de supervisión
- Estadísticas en tiempo real
- Filtros y búsquedas avanzadas

## 🐛 Solución de Problemas

### Error de Conexión a Base de Datos
```bash
# Verificar que PostgreSQL esté ejecutándose
pg_isready

# Verificar conexión
psql -d instituto_belleza_dev -c "SELECT 1;"
```

### Puerto en Uso
```bash
# Verificar qué está usando el puerto 5000
netstat -tulpn | grep :5000

# Cambiar puerto en backend/.env
PORT=5001
```

### Problemas con Dependencias
```bash
# Limpiar caché y reinstalar
rm -rf node_modules package-lock.json
npm install

# Para backend y frontend por separado
cd backend && rm -rf node_modules package-lock.json && npm install
cd ../frontend && rm -rf node_modules package-lock.json && npm install
```

### Error de Prisma
```bash
cd backend

# Regenerar cliente
npx prisma generate

# Resetear base de datos (¡cuidado: borra todos los datos!)
npx prisma migrate reset
```

## 📚 Recursos Adicionales

- **Documentación de API**: Disponible en `/api` endpoints
- **Documentación de Testing**: `TESTING_IMPLEMENTATION.md`
- **Documentación de Deployment**: `DEPLOYMENT.md`
- **Logs de Aplicación**: `backend/logs/` (en desarrollo)

## 🆘 Obtener Ayuda

1. Verificar logs en la consola de desarrollo
2. Revisar `backend/logs/` para errores del servidor
3. Usar `node scripts/test-local-setup.js` para diagnóstico
4. Verificar que todos los servicios estén ejecutándose

¡Listo para desarrollar! 🎉