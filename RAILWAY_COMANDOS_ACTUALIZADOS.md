# 🚂 Railway - Comandos Actualizados 2024

## 🔧 Comandos Correctos para Railway

### 1. **Instalar Railway CLI**
```bash
npm install -g @railway/cli
```

### 2. **Login**
```bash
railway login
```

### 3. **Crear Proyecto**
```bash
railway init
```
- Selecciona "Empty Project"
- Nombre: "moderna-dallas-app"

### 4. **Agregar PostgreSQL**

**🎯 MÉTODO RECOMENDADO - Dashboard:**
```bash
railway open
```
Luego en el Dashboard:
1. Clic en "New Service"
2. Selecciona "Database"
3. Selecciona "PostgreSQL"
4. Railway lo configura automáticamente

**📋 Método alternativo - Terminal:**
```bash
railway service create
```
- Selecciona "Database"
- Selecciona "PostgreSQL"

### 5. **Configurar Variables de Entorno**
```bash
railway open
```
En el Dashboard → Variables → Agregar:
```env
JWT_SECRET=moderna_dallas_jwt_super_secreto_2024
SESSION_SECRET=moderna_dallas_session_super_secreto_2024
NODE_ENV=production
HOST=0.0.0.0
```

### 6. **Deploy**
```bash
railway up
```

### 7. **Ver tu URL**
```bash
railway domain
```

## 🔍 Comandos Útiles

### Ver logs:
```bash
railway logs
```

### Ver estado:
```bash
railway status
```

### Conectar a base de datos:
```bash
railway connect
```

### Re-deploy:
```bash
railway up
```

### Abrir Dashboard:
```bash
railway open
```

## 🎯 Proceso Completo Actualizado

```bash
# 1. Login
railway login

# 2. Crear proyecto
railway init

# 3. Abrir Dashboard para agregar PostgreSQL
railway open
# → New Service → Database → PostgreSQL

# 4. Configurar variables (en Dashboard)
# JWT_SECRET, SESSION_SECRET, NODE_ENV, HOST

# 5. Deploy
railway up

# 6. Ver URL
railway domain
```

¡Eso es todo! 🚀