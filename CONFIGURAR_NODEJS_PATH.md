# 🔧 Configurar Node.js en el PATH de Windows

## 📋 **Método 1: Instalación Automática (Recomendado)**

### **Paso 1: Descargar Node.js**
1. Ir a: https://nodejs.org/
2. Descargar la versión **LTS** (Long Term Support)
3. Ejecutar el instalador `.msi`

### **Paso 2: Instalación con PATH Automático**
1. **Ejecutar el instalador** como administrador
2. **Marcar la casilla**: "Automatically install the necessary tools"
3. **Marcar la casilla**: "Add to PATH" (debería estar marcada por defecto)
4. **Completar la instalación**
5. **Reiniciar la computadora**

### **Paso 3: Verificar**
Abrir **CMD** o **PowerShell** y ejecutar:
```cmd
node --version
npm --version
```

---

## 🛠️ **Método 2: Configuración Manual del PATH**

### **Si Node.js ya está instalado pero no en el PATH:**

#### **Paso 1: Encontrar la Ruta de Node.js**
Buscar Node.js en estas ubicaciones comunes:
- `C:\Program Files\nodejs\`
- `C:\Program Files (x86)\nodejs\`
- `C:\Users\[TuUsuario]\AppData\Roaming\npm\`

#### **Paso 2: Abrir Variables de Entorno**
1. **Presionar** `Windows + R`
2. **Escribir**: `sysdm.cpl`
3. **Presionar** Enter
4. **Ir a la pestaña** "Opciones avanzadas"
5. **Hacer clic** en "Variables de entorno"

#### **Paso 3: Editar la Variable PATH**
1. En **"Variables del sistema"**, buscar **"Path"**
2. **Seleccionar "Path"** y hacer clic en **"Editar"**
3. **Hacer clic** en **"Nuevo"**
4. **Agregar la ruta** de Node.js (ej: `C:\Program Files\nodejs\`)
5. **Hacer clic** en **"Aceptar"** en todas las ventanas

#### **Paso 4: Reiniciar Terminal**
1. **Cerrar** todas las ventanas de CMD/PowerShell
2. **Abrir una nueva** terminal
3. **Probar**: `node --version`

---

## 🚀 **Método 3: Usar Ruta Completa (Temporal)**

### **Si no quieres modificar el PATH:**

```cmd
# Usar ruta completa a Node.js
"C:\Program Files\nodejs\node.exe" setup-sqlite.js

# O navegar al directorio de Node.js
cd "C:\Program Files\nodejs"
node "C:\ruta\a\tu\proyecto\setup-sqlite.js"
```

---

## 🔍 **Método 4: Encontrar Node.js Automáticamente**

### **Script para encontrar Node.js:**

```cmd
# Buscar node.exe en el sistema
where node

# Si no funciona, buscar manualmente
dir /s C:\ node.exe
```

---

## ✅ **Verificación Completa**

### **Después de configurar el PATH:**

```cmd
# Verificar Node.js
node --version

# Verificar npm
npm --version

# Verificar npx
npx --version

# Probar instalación de paquete
npm --version
```

---

## 🔧 **Solución de Problemas**

### **Error: "node no se reconoce"**
1. **Verificar** que Node.js esté instalado
2. **Verificar** la ruta en el PATH
3. **Reiniciar** la terminal
4. **Reiniciar** la computadora si es necesario

### **Error: "Acceso denegado"**
1. **Ejecutar CMD** como administrador
2. **Reinstalar Node.js** como administrador

### **Error: "npm no funciona"**
```cmd
# Reinstalar npm
npm install -g npm@latest
```

---

## 🎯 **Pasos Rápidos (Resumen)**

### **Para Instalación Nueva:**
1. Descargar Node.js LTS desde nodejs.org
2. Instalar marcando "Add to PATH"
3. Reiniciar computadora
4. Probar: `node --version`

### **Para Configuración Manual:**
1. Encontrar carpeta de Node.js
2. Agregar ruta al PATH del sistema
3. Reiniciar terminal
4. Probar: `node --version`

---

## 🚀 **Una Vez Configurado:**

```cmd
# Navegar a tu proyecto
cd "C:\ruta\a\tu\proyecto"

# Ejecutar configuración SQLite
node setup-sqlite.js

# O usar npm directamente
npm run setup:sqlite
```

---

## 💡 **Consejos Adicionales**

### **Versiones Recomendadas:**
- **Node.js**: 18 LTS o superior
- **npm**: Se incluye con Node.js

### **Herramientas Útiles:**
- **nvm-windows**: Para gestionar múltiples versiones de Node.js
- **Chocolatey**: Gestor de paquetes para Windows

### **Verificar Instalación:**
```cmd
node --version && npm --version && echo "Node.js configurado correctamente!"
```

¡Una vez configurado podrás ejecutar todos los scripts de la aplicación! 🎉