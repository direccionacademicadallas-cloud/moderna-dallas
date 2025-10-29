# 🗄️ Alternativas de Base de Datos SIN Instalar PostgreSQL

## 🎯 **Opción 1: SQLite (RECOMENDADA - Más Fácil)**

### ✅ Ventajas
- No requiere instalación
- Archivo único en tu proyecto
- Perfecto para desarrollo y pruebas
- Ya configurado en el proyecto

### 🚀 Cómo usar
```bash
# Ya está configurado! Solo ejecuta:
cd backend
npx prisma generate
npx prisma db push
npx prisma db seed
```

La base de datos se creará automáticamente como `backend/dev.db`

---

## 🐳 **Opción 2: PostgreSQL con Docker**

### ✅ Ventajas
- PostgreSQL real sin instalación compleja
- Fácil de iniciar y parar
- Datos persistentes

### 📋 Requisitos
- Docker Desktop instalado

### 🚀 Cómo usar
```bash
# 1. Iniciar PostgreSQL con Docker
docker-compose -f docker-compose.dev.yml up -d

# 2. Configurar backend/.env
DATABASE_URL="postgresql://postgres:password123@localhost:5432/instituto_belleza_dev?schema=public"

# 3. Configurar base de datos
cd backend
npx prisma generate
npx prisma db push
npx prisma db seed

# 4. Acceder a Adminer (opcional)
# http://localhost:8080
# Servidor: postgres, Usuario: postgres, Contraseña: password123
```

---

## ☁️ **Opción 3: Base de Datos en la Nube (Gratis)**

### A. Supabase (Recomendado)
1. Ir a https://supabase.com
2. Crear cuenta gratuita
3. Crear nuevo proyecto
4. Copiar la URL de conexión
5. Pegar en `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres?schema=public"
```

### B. Railway
1. Ir a https://railway.app
2. Crear cuenta con GitHub
3. Crear proyecto PostgreSQL
4. Copiar URL de conexión

### C. Neon
1. Ir a https://neon.tech
2. Crear cuenta gratuita
3. Crear base de datos
4. Copiar URL de conexión

---

## 🎯 **Recomendación por Caso de Uso**

### 🏃‍♂️ **Para Prueba Rápida**
**Usar SQLite** (ya configurado)
- Cero configuración adicional
- Funciona inmediatamente

### 🔧 **Para Desarrollo Serio**
**Usar Docker PostgreSQL**
- Base de datos real
- Fácil de gestionar

### 🌐 **Para Compartir/Demo**
**Usar Base de Datos en la Nube**
- Accesible desde cualquier lugar
- No depende de tu máquina local

---

## 🚀 **Pasos Siguientes (SQLite - Recomendado)**

Como ya configuré SQLite, solo necesitas:

```bash
# 1. Si tienes Node.js instalado:
cd backend
npm install
npx prisma generate
npx prisma db push
npx prisma db seed

# 2. Ejecutar backend
npm run dev

# 3. En otra terminal, ejecutar frontend
cd ../frontend
npm install
npm run dev
```

### 🌐 URLs
- Frontend: http://localhost:3000
- Backend: http://localhost:5000/api/health

### 👤 Usuarios de Prueba
- admin@instituto.com (Administrador)
- supervisor@instituto.com (Supervisor)  
- instructor@instituto.com (Instructor)

---

## 🆘 **Si No Tienes Node.js**

### Opción A: Instalar Node.js
- Descargar desde: https://nodejs.org/
- Versión LTS recomendada

### Opción B: Usar Demo Visual
- Abrir `demo.html` en tu navegador
- Ver todas las funcionalidades sin configuración

---

## 🔧 **Verificar que Funciona**

```bash
# Verificar que la base de datos funciona
cd backend
npx prisma studio
# Se abre interfaz web para ver los datos

# Verificar backend
curl http://localhost:5000/api/health
# Debería devolver: {"status":"OK",...}
```

¡Listo para probar! 🎉