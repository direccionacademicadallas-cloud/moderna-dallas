# ✅ Render Deployment - Checklist Rápido

## 🎯 **Objetivo:** Tu app online en 15-20 minutos

---

## 📋 **Paso 1: GitHub (5 minutos)**

### ¿Tienes tu código en GitHub?
- ✅ **SÍ** → Continúa al Paso 2
- ❌ **NO** → Ejecuta estos comandos:

```bash
# Inicializar git (si no lo tienes)
git init

# Agregar archivos
git add .

# Commit
git commit -m "MODERNA DALLAS ready for Render"

# Crear repositorio en GitHub:
# 1. Ve a github.com
# 2. Clic "New repository"
# 3. Nombre: "moderna-dallas"
# 4. Clic "Create repository"

# Conectar y subir
git remote add origin https://github.com/TU_USUARIO/moderna-dallas.git
git branch -M main
git push -u origin main
```

---

## 📋 **Paso 2: Render Account (2 minutos)**

1. **Ve a:** https://render.com
2. **Clic:** "Get Started for Free"
3. **Sign up with GitHub** ← Recomendado
4. **Autorizar** acceso a repositorios

---

## 📋 **Paso 3: PostgreSQL Database (3 minutos)**

1. **Render Dashboard** → **"New +"**
2. **Seleccionar:** "PostgreSQL"
3. **Configurar:**
   ```
   Name: moderna-dallas-db
   Database: moderna_dallas
   User: moderna_user
   Region: Oregon (US West)
   ```
4. **Clic:** "Create Database"
5. **⚠️ COPIAR:** "External Database URL" (la necesitas después)

---

## 📋 **Paso 4: Web Service (3 minutos)**

1. **Render Dashboard** → **"New +"**
2. **Seleccionar:** "Web Service"
3. **Connect repository:** "moderna-dallas"
4. **Configurar:**
   ```
   Name: moderna-dallas-app
   Environment: Node
   Build Command: npm run build:production
   Start Command: npm run start:production
   ```
5. **Clic:** "Create Web Service"

---

## 📋 **Paso 5: Variables de Entorno (5 minutos)**

En tu **Web Service** → **"Environment"** → Agregar:

```env
DATABASE_URL
<Pegar aquí la External Database URL>

JWT_SECRET
ModernaDallas2024_JWT_Uf5cEOoeEJmlv7fJVoEbWXitDj9sLBgisorUbmNV

SESSION_SECRET
ModernaDallas2024_SESSION_yoSzL7fGP8yE1Wz7UT4WVWiMvH8M6zZxr0D3gZTv

NODE_ENV
production

HOST
0.0.0.0
```

**Clic:** "Save Changes"

---

## 📋 **Paso 6: Deploy Automático (5-10 minutos)**

Render automáticamente:
1. ✅ Instala dependencias
2. ✅ Compila la aplicación
3. ✅ Configura base de datos
4. ✅ Inicia el servidor

**Ver progreso:** Web Service → "Logs"

---

## 🎉 **¡Listo! Tu URL Pública**

**Buscar en:** Web Service → URL principal
**Formato:** `https://moderna-dallas-app.onrender.com`

---

## 🔍 **Verificar que Funciona**

1. **Abrir tu URL**
2. **Probar login** con botones de desarrollo:
   - Admin: admin@modernadallas.com
   - Supervisor: supervisor@modernadallas.com
   - Instructor: instructor@modernadallas.com
3. **Crear usuarios, áreas, exámenes**

---

## 🆘 **Si Algo Sale Mal**

### **Build Failed:**
- Ver **Logs** en Render Dashboard
- Verificar que `npm run build:production` funciona localmente

### **Database Error:**
- Verificar **DATABASE_URL** en Environment
- Usar "External Database URL" (no Internal)

### **App no carga:**
- Esperar 30-60 segundos (primera carga es lenta)
- Verificar todas las variables de entorno

---

## 📱 **Compartir tu App**

**URL final:** `https://tu-app.onrender.com`

**Características:**
- 🌍 **Accesible globalmente**
- 📱 **Responsive** (móviles, tablets)
- 🔒 **HTTPS seguro**
- 🆓 **Completamente gratis**

---

## 🎯 **Tiempo Total Estimado**

- ⚡ **Con GitHub existente:** 10-15 minutos
- 🔧 **Sin GitHub:** 15-20 minutos
- 🚀 **Deploy automático:** 5-10 minutos adicionales

**¡Tu aplicación estará online muy pronto!** 🌟