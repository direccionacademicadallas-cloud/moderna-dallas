# 🗄️ Configuración Manual SQLite - Instituto de Belleza

## 📋 **Requisitos**
- Node.js 18+ instalado
- Terminal/CMD con acceso a npm

## 🚀 **Pasos Exactos a Seguir**

### **Paso 1: Verificar Node.js**
Abrir terminal/CMD y ejecutar:
```bash
node --version
npm --version
```
Si no funciona, descargar Node.js desde: https://nodejs.org/

### **Paso 2: Navegar al Proyecto**
```bash
cd "ruta\a\tu\proyecto\instituto-belleza"
```

### **Paso 3: Instalar Dependencias Principales**
```bash
npm install
```

### **Paso 4: Instalar Dependencias del Backend**
```bash
cd backend
npm install
```

### **Paso 5: Instalar Dependencias del Frontend**
```bash
cd ..\frontend
npm install
cd ..
```

### **Paso 6: Configurar Base de Datos SQLite**
```bash
cd backend
npx prisma generate
npx prisma db push
npx prisma db seed
```

### **Paso 7: Iniciar Backend**
En una terminal:
```bash
cd backend
npm run dev
```
Dejar esta terminal abierta.

### **Paso 8: Iniciar Frontend**
En OTRA terminal nueva:
```bash
cd frontend
npm run dev
```

## 🌐 **Verificar que Funciona**

### URLs a Probar:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000/api/health

### Usuarios de Prueba:
- **admin@instituto.com** (Administrador)
- **supervisor@instituto.com** (Supervisor)
- **instructor@instituto.com** (Instructor)

## 🔧 **Si Hay Errores**

### Error: "Cannot find module"
```bash
# Limpiar e instalar de nuevo
rm -rf node_modules package-lock.json
npm install
```

### Error: "Port already in use"
```bash
# Cambiar puerto en backend/.env
PORT=5001
```

### Error: "Prisma not found"
```bash
cd backend
npm install prisma @prisma/client
npx prisma generate
```

## 📁 **Archivos Importantes**

- **Base de datos**: `backend/dev.db` (se crea automáticamente)
- **Configuración backend**: `backend/.env`
- **Configuración frontend**: `frontend/.env`

## 🎯 **Estado Actual**

✅ **SQLite configurado** en `backend/prisma/schema.prisma`
✅ **Variables de entorno** configuradas en `backend/.env`
✅ **Scripts listos** para ejecutar

## 🆘 **Alternativas si No Funciona**

### Opción A: Demo Visual
Abrir `demo.html` o `frontend-only-demo.html` en el navegador

### Opción B: Instalar Node.js
1. Ir a https://nodejs.org/
2. Descargar versión LTS
3. Instalar y reiniciar terminal
4. Repetir pasos anteriores

### Opción C: Usar Docker (si está disponible)
```bash
docker-compose -f docker-compose.dev.yml up -d
```

## 📞 **Siguiente Paso**

Una vez que tengas Node.js funcionando:
1. Ejecutar los pasos 3-8 en orden
2. Abrir http://localhost:3000 en el navegador
3. ¡Disfrutar la aplicación!

¿En qué paso necesitas ayuda?