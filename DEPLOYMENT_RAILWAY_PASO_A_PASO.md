# 🚂 Deployment Global con Railway - Paso a Paso

## 🎯 Resultado Final
Al completar estos pasos tendrás:
- ✅ URL pública accesible desde cualquier lugar: `https://tu-app.railway.app`
- ✅ Base de datos PostgreSQL en la nube (gratis)
- ✅ SSL automático (HTTPS)
- ✅ Deploy automático desde GitHub

---

## 📋 Paso 1: Instalar Railway CLI

```bash
npm install -g @railway/cli
```

**Verificar instalación:**
```bash
railway --version
```

---

## 🔐 Paso 2: Crear Cuenta y Login

1. **Crear cuenta en Railway:**
   - Ve a: https://railway.app
   - Haz clic en "Start a New Project"
   - Regístrate con GitHub (recomendado)

2. **Login desde terminal:**
```bash
railway login
```
Se abrirá tu navegador para autenticarte.

---

## 🚀 Paso 3: Inicializar Proyecto

```bash
# En la carpeta raíz de tu proyecto
railway init
```

**Selecciona:**
- ✅ "Empty Project" 
- ✅ Nombre: "moderna-dallas-app"

---

## 🗄️ Paso 4: Agregar Base de Datos

**Opción A: Desde el Dashboard (Recomendado)**
1. Ejecuta: `railway open`
2. En el Dashboard, clic en "New Service"
3. Selecciona "Database" → **"MySQL"** o "PostgreSQL"
4. Railway creará automáticamente la base de datos

**Opción B: Desde terminal (si está disponible)**
```bash
railway service create --database mysql
# o
railway service create --database postgresql
```

**🎯 Recomendación:** MySQL es más familiar para muchos desarrolladores y funciona perfectamente con Prisma.

---

## ⚙️ Paso 5: Configurar Variables de Entorno

1. **Abrir Railway Dashboard:**
```bash
railway open
```

2. **En el Dashboard, ir a Variables:**
   - Clic en tu proyecto
   - Clic en "Variables" en el menú lateral

3. **Agregar estas variables:**

```env
# JWT y Sesiones (IMPORTANTE: cambia estos valores)
JWT_SECRET=moderna_dallas_jwt_super_secreto_2024
SESSION_SECRET=moderna_dallas_session_super_secreto_2024

# Entorno
NODE_ENV=production
HOST=0.0.0.0

# OAuth Google (opcional - solo si quieres login con Google)
GOOGLE_CLIENT_ID=tu_google_client_id_aqui
GOOGLE_CLIENT_SECRET=tu_google_client_secret_aqui
```

**⚠️ IMPORTANTE:** 
- `DATABASE_URL` y `PORT` se configuran automáticamente
- `FRONTEND_URL` se configura automáticamente con tu dominio Railway

---

## 🚀 Paso 6: Hacer el Deploy

```bash
railway up
```

**Esto hará:**
1. ✅ Subir tu código a Railway
2. ✅ Instalar dependencias
3. ✅ Compilar backend y frontend
4. ✅ Configurar base de datos
5. ✅ Iniciar la aplicación

**⏱️ Tiempo estimado:** 3-5 minutos

---

## 🌐 Paso 7: Obtener tu URL Pública

```bash
railway domain
```

O ve al Dashboard y copia la URL que aparece.

**Tu app estará disponible en:**
`https://moderna-dallas-app-production.up.railway.app`

---

## 🗄️ Paso 8: Configurar Base de Datos (Automático)

Railway ejecutará automáticamente:
1. ✅ Migraciones de Prisma
2. ✅ Datos de ejemplo (usuarios de prueba)

**Usuarios disponibles después del deploy:**
- **Admin:** admin@modernadallas.com
- **Supervisor:** supervisor@modernadallas.com  
- **Instructor:** instructor@modernadallas.com

---

## 🔧 Comandos Útiles

### Ver logs en tiempo real:
```bash
railway logs
```

### Abrir Dashboard:
```bash
railway open
```

### Ver estado del deploy:
```bash
railway status
```

### Conectar a base de datos:
```bash
railway connect postgresql
```

### Re-deploy:
```bash
railway up
```

---

## 🎉 ¡Listo! Tu App Está Online

### ✅ Funcionalidades Disponibles:
- 🌐 **Acceso global** desde cualquier dispositivo
- 📱 **Responsive** - funciona en móviles y tablets
- 🔐 **Login seguro** con sistema de desarrollo
- 👥 **Gestión de usuarios** completa
- 📊 **Dashboard** con estadísticas
- 🎯 **Sistema de exámenes** funcional
- 📈 **Supervisión** en tiempo real

### 📱 Compartir con Otros:
Simplemente comparte la URL:
`https://tu-app.railway.app`

**Cualquier persona puede acceder desde:**
- 💻 Computadoras
- 📱 Teléfonos móviles
- 📱 Tablets
- 🌍 Cualquier lugar del mundo

---

## 🔄 Deploy Automático (Opcional)

### Conectar con GitHub:
1. Sube tu código a GitHub
2. En Railway Dashboard → Settings → Connect GitHub
3. Cada vez que hagas `git push`, se actualizará automáticamente

---

## 🆘 Solución de Problemas

### ❌ Error de Build:
```bash
# Ver logs detallados
railway logs --tail

# Re-intentar deploy
railway up --detach
```

### ❌ Error de Base de Datos:
```bash
# Conectar y verificar
railway connect postgresql
\dt  # Ver tablas
\q   # Salir
```

### ❌ Variables de Entorno:
```bash
# Ver variables actuales
railway variables

# Agregar variable
railway variables set JWT_SECRET=nuevo_valor
```

### ❌ App no carga:
1. Verificar que el deploy terminó: `railway status`
2. Ver logs: `railway logs`
3. Verificar variables: `railway variables`

---

## 💰 Costos

### ✅ Plan Gratuito Incluye:
- 🆓 **$5 USD de crédito mensual** (suficiente para apps pequeñas)
- 🗄️ **PostgreSQL gratuito** (1GB)
- 🌐 **Dominio gratuito** (.railway.app)
- 🔒 **SSL automático**
- 📊 **Monitoreo básico**

### 💡 Para Uso Intensivo:
- Si superas $5/mes, Railway cobra solo lo que uses
- Típicamente $10-20/mes para apps de producción

---

## 🎯 Próximos Pasos Recomendados

1. **✅ Probar todas las funcionalidades**
2. **📱 Compartir URL con usuarios de prueba**
3. **🔧 Configurar dominio personalizado** (opcional)
4. **📊 Monitorear uso y performance**
5. **🔄 Configurar deploy automático desde GitHub**

¡Tu aplicación MODERNA DALLAS ya está disponible globalmente! 🌍✨