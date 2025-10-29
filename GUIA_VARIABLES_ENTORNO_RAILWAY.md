# 🔧 Variables de Entorno en Railway - Guía Detallada

## 🎯 **¿Qué son las Variables de Entorno?**

Las variables de entorno son configuraciones secretas que tu aplicación necesita para funcionar en producción, como:
- 🔐 **Claves secretas** (JWT, sesiones)
- 🗄️ **Conexiones de base de datos**
- 🌐 **URLs y puertos**
- 🔑 **Credenciales de APIs externas**

## 📋 **Variables Necesarias para MODERNA DALLAS**

### ✅ **Variables OBLIGATORIAS** (tu app no funcionará sin estas):

```env
JWT_SECRET=moderna_dallas_jwt_super_secreto_2024_cambiar_esto
SESSION_SECRET=moderna_dallas_session_super_secreto_2024_cambiar_esto
NODE_ENV=production
HOST=0.0.0.0
```

### 🔄 **Variables AUTOMÁTICAS** (Railway las crea automáticamente):

```env
DATABASE_URL=mysql://usuario:password@host:puerto/database
PORT=3000
RAILWAY_PUBLIC_DOMAIN=tu-app.railway.app
```

### 🔑 **Variables OPCIONALES** (solo si quieres login con Google):

```env
GOOGLE_CLIENT_ID=tu_google_client_id_aqui
GOOGLE_CLIENT_SECRET=tu_google_client_secret_aqui
```

---

## 🖥️ **Cómo Agregar Variables - Paso a Paso**

### **Método 1: Desde el Dashboard (Recomendado)**

#### 1. **Abrir Railway Dashboard**
```bash
railway open
```
Esto abre tu navegador con el panel de Railway.

#### 2. **Navegar a Variables**
- En el Dashboard, verás tu proyecto
- Clic en tu proyecto (moderna-dallas-app)
- En el menú lateral, clic en **"Variables"**

#### 3. **Agregar Variables Una por Una**
- Clic en **"New Variable"**
- **Name:** `JWT_SECRET`
- **Value:** `moderna_dallas_jwt_super_secreto_2024_cambiar_esto`
- Clic en **"Add"**

Repetir para cada variable:

```
Name: SESSION_SECRET
Value: moderna_dallas_session_super_secreto_2024_cambiar_esto

Name: NODE_ENV  
Value: production

Name: HOST
Value: 0.0.0.0
```

#### 4. **Verificar Variables**
Deberías ver todas las variables listadas en el Dashboard.

---

### **Método 2: Desde Terminal (Alternativo)**

```bash
# Agregar variables una por una
railway variables set JWT_SECRET=moderna_dallas_jwt_super_secreto_2024_cambiar_esto
railway variables set SESSION_SECRET=moderna_dallas_session_super_secreto_2024_cambiar_esto
railway variables set NODE_ENV=production
railway variables set HOST=0.0.0.0

# Ver todas las variables
railway variables
```

---

## 🔐 **Explicación de Cada Variable**

### **JWT_SECRET**
```env
JWT_SECRET=moderna_dallas_jwt_super_secreto_2024_cambiar_esto
```
- **¿Qué es?** Clave para firmar tokens de autenticación
- **¿Por qué importante?** Sin esto, el login no funciona
- **¿Cómo generar?** Usa una cadena larga y aleatoria
- **Ejemplo seguro:** `mD2024_jwt_9x8w7v6u5t4s3r2q1p0o9i8u7y6t5r4e3w2q1`

### **SESSION_SECRET**
```env
SESSION_SECRET=moderna_dallas_session_super_secreto_2024_cambiar_esto
```
- **¿Qué es?** Clave para cifrar sesiones de usuario
- **¿Por qué importante?** Protege las sesiones de usuarios
- **¿Cómo generar?** Otra cadena larga y diferente al JWT_SECRET
- **Ejemplo seguro:** `mD2024_session_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0`

### **NODE_ENV**
```env
NODE_ENV=production
```
- **¿Qué es?** Le dice a Node.js que está en producción
- **¿Por qué importante?** Activa optimizaciones y seguridad
- **Valor fijo:** Siempre `production`

### **HOST**
```env
HOST=0.0.0.0
```
- **¿Qué es?** IP donde el servidor escucha conexiones
- **¿Por qué importante?** Permite que Railway acceda al servidor
- **Valor fijo:** Siempre `0.0.0.0`

---

## 🔒 **Generar Claves Seguras**

### **Opción 1: Generador Online**
- Ve a: https://www.uuidgenerator.net/
- Genera varios UUIDs
- Combínalos: `moderna_dallas_jwt_abc123def456ghi789`

### **Opción 2: Desde Terminal**
```bash
# En Windows PowerShell
[System.Web.Security.Membership]::GeneratePassword(32, 5)

# En Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### **Opción 3: Manual**
Crea cadenas largas con:
- Letras mayúsculas y minúsculas
- Números
- Símbolos: `_-@#$%`
- Mínimo 32 caracteres

**Ejemplo:**
```
JWT_SECRET=ModernaDallas2024_JWT_x9K2mP8qR5vN3wL7bF1cH6jS4tY0uI9oE8rT7yU6i5
SESSION_SECRET=ModernaDallas2024_SESSION_a3B7nM2kQ9xZ5cV8bN1mL4pS6tR0wE3qY7uI2oP5
```

---

## ⚠️ **Errores Comunes y Soluciones**

### **Error: "JWT_SECRET is required"**
```
❌ Problema: Variable JWT_SECRET no configurada
✅ Solución: Agregar JWT_SECRET en Railway Dashboard
```

### **Error: "Cannot connect to database"**
```
❌ Problema: DATABASE_URL no existe
✅ Solución: Verificar que agregaste MySQL en Railway Dashboard
```

### **Error: "Port already in use"**
```
❌ Problema: Variable PORT mal configurada
✅ Solución: NO agregar PORT manualmente (Railway lo hace automáticamente)
```

### **Error: "Session secret required"**
```
❌ Problema: Variable SESSION_SECRET no configurada
✅ Solución: Agregar SESSION_SECRET en Railway Dashboard
```

---

## 🔍 **Verificar Variables**

### **Desde Railway Dashboard:**
1. `railway open`
2. Clic en tu proyecto
3. Clic en "Variables"
4. Deberías ver todas las variables listadas

### **Desde Terminal:**
```bash
railway variables
```

### **En los Logs de la App:**
```bash
railway logs
```
Busca mensajes como:
- ✅ `Server running on 0.0.0.0:3000`
- ✅ `Database connected successfully`
- ❌ `JWT_SECRET is required` (error)

---

## 📱 **Variables para Login con Google (Opcional)**

Si quieres que los usuarios puedan hacer login con Google:

### 1. **Crear Proyecto en Google Cloud Console**
- Ve a: https://console.cloud.google.com/
- Crear nuevo proyecto: "MODERNA DALLAS App"
- Habilitar "Google+ API"

### 2. **Crear Credenciales OAuth**
- APIs & Services → Credentials
- Create Credentials → OAuth 2.0 Client ID
- Application type: Web application
- Authorized redirect URIs: `https://tu-app.railway.app/api/auth/google/callback`

### 3. **Agregar Variables en Railway**
```env
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
```

---

## 🎯 **Checklist Final**

Antes de hacer `railway up`, verifica:

- ✅ **JWT_SECRET** configurado (cadena larga y única)
- ✅ **SESSION_SECRET** configurado (diferente al JWT_SECRET)
- ✅ **NODE_ENV** = `production`
- ✅ **HOST** = `0.0.0.0`
- ✅ **MySQL agregado** en Railway Dashboard
- ✅ **Variables visibles** en Railway Dashboard

---

## 🚀 **Después de Configurar Variables**

```bash
# Deploy tu aplicación
railway up

# Ver logs para verificar que todo funciona
railway logs

# Obtener tu URL pública
railway domain
```

**¡Tu aplicación debería estar funcionando perfectamente!** 🎉

---

## 🆘 **¿Necesitas Ayuda?**

Si tienes problemas:
1. **Verifica variables:** `railway variables`
2. **Ve los logs:** `railway logs`
3. **Revisa el Dashboard:** `railway open`

**Variables más importantes:** JWT_SECRET y SESSION_SECRET - sin estas, la app no funciona.