# 🚀 Cómo Ejecutar la Aplicación Instituto de Belleza

## 📋 Requisitos Previos

### 1. Instalar Node.js
- Descargar desde: https://nodejs.org/
- Versión recomendada: 18 LTS o superior
- Verificar instalación: `node --version` y `npm --version`

### 2. Instalar PostgreSQL
- Descargar desde: https://www.postgresql.org/download/
- Crear base de datos: `instituto_belleza_dev`

## 🔧 Configuración Paso a Paso

### Paso 1: Preparar el Entorno
```bash
# 1. Abrir terminal en la carpeta del proyecto
cd "ruta/a/tu/proyecto"

# 2. Instalar dependencias principales
npm install

# 3. Instalar dependencias del backend
cd backend
npm install

# 4. Instalar dependencias del frontend
cd ../frontend
npm install
cd ..
```

### Paso 2: Configurar Base de Datos
```bash
# 1. Crear base de datos PostgreSQL
createdb instituto_belleza_dev

# 2. Ir al directorio backend
cd backend

# 3. Generar cliente Prisma
npx prisma generate

# 4. Aplicar esquema a la base de datos
npx prisma db push

# 5. Poblar con datos de ejemplo
npx prisma db seed
```

### Paso 3: Configurar Variables de Entorno

Editar `backend/.env`:
```env
# Configuración del servidor
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Base de datos (actualizar con tus credenciales)
DATABASE_URL="postgresql://tu_usuario:tu_password@localhost:5432/instituto_belleza_dev?schema=public"

# JWT
JWT_SECRET=desarrollo-jwt-secret-key-instituto-belleza-2024
JWT_EXPIRES_IN=7d

# Google OAuth (opcional para pruebas)
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Sesión
SESSION_SECRET=desarrollo-session-secret-instituto-belleza-2024
```

Editar `frontend/.env`:
```env
# API del backend
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Ejecutar la Aplicación

### Método 1: Ejecutar Todo Junto (Recomendado)
```bash
# Desde la raíz del proyecto
npm run dev
```

### Método 2: Ejecutar por Separado
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend (nueva terminal)
cd frontend
npm run dev
```

## 🌐 Acceder a la Aplicación

Una vez ejecutándose:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health
- **Métricas**: http://localhost:5000/api/metrics
- **Base de Datos (Prisma Studio)**: `npx prisma studio` (desde backend/)

## 👤 Usuarios de Prueba

Después del seed de la base de datos:

### Administrador
- **Email**: admin@instituto.com
- **Rol**: ADMIN
- **Permisos**: Acceso completo al sistema

### Supervisor
- **Email**: supervisor@instituto.com
- **Rol**: SUPERVISOR
- **Permisos**: Supervisión de exámenes y reportes

### Instructor
- **Email**: instructor@instituto.com
- **Rol**: INSTRUCTOR
- **Permisos**: Creación y gestión de exámenes

## 🧪 Probar Funcionalidades

### 1. Autenticación
- Ir a http://localhost:3000
- Hacer clic en "Iniciar Sesión"
- Usar uno de los usuarios de prueba

### 2. Gestión de Usuarios
- Navegar a "Usuarios"
- Crear, editar, eliminar usuarios
- Asignar roles y áreas

### 3. Gestión de Áreas
- Navegar a "Áreas"
- Crear nuevas áreas de estudio
- Asignar usuarios a áreas

### 4. Sistema de Exámenes
- Navegar a "Exámenes"
- Crear nuevo examen
- Agregar preguntas
- Asignar a estudiantes

### 5. Supervisión
- Navegar a "Supervisión"
- Ver estadísticas en tiempo real
- Usar filtros y búsquedas

## 🔧 Solución de Problemas

### Error: "Cannot connect to database"
```bash
# Verificar que PostgreSQL esté ejecutándose
pg_isready

# Verificar conexión
psql -d instituto_belleza_dev -c "SELECT 1;"
```

### Error: "Port 3000 is already in use"
```bash
# Cambiar puerto en frontend/vite.config.ts
export default defineConfig({
  server: {
    port: 3001
  }
})
```

### Error: "Port 5000 is already in use"
```bash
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

## 📊 Verificar que Todo Funciona

### 1. Verificar Backend
```bash
curl http://localhost:5000/api/health
```
Debería devolver: `{"status":"OK","message":"Instituto de Belleza API is running"}`

### 2. Verificar Frontend
Abrir http://localhost:3000 en el navegador

### 3. Verificar Base de Datos
```bash
cd backend
npx prisma studio
```

## 🎯 Próximos Pasos

1. **Configurar OAuth de Google** (opcional)
   - Crear proyecto en Google Cloud Console
   - Obtener Client ID y Secret
   - Actualizar variables de entorno

2. **Personalizar la Aplicación**
   - Modificar estilos en `frontend/src/index.css`
   - Agregar nuevas funcionalidades
   - Configurar datos específicos

3. **Preparar para Producción**
   - Seguir guía en `DEPLOYMENT.md`
   - Configurar SSL
   - Configurar servidor de producción

## 📞 Soporte

Si encuentras problemas:
1. Verificar logs en la consola
2. Revisar archivos de configuración (.env)
3. Verificar que todos los servicios estén ejecutándose
4. Consultar documentación adicional en el proyecto

¡Disfruta explorando el sistema! 🎉