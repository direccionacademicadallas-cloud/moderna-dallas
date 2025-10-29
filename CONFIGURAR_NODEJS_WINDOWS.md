# 🔧 Cómo Configurar Node.js en el PATH de Windows

## 📋 **Método 1: Instalación Automática (Recomendado)**

### **Paso 1: Descargar Node.js**
1. Ir a: https://nodejs.org/
2. Descargar **LTS** (versión estable)
3. Ejecutar el instalador (.msi)
4. **IMPORTANTE**: Marcar la casilla "Add to PATH" durante la instalación

### **Paso 2: Verificar Instalación**
1. **Cerrar todas las ventanas de CMD/PowerShell**
2. Abrir nueva ventana de CMD
3. Ejecutar:
```cmd
node --version
npm --version
```

---

## 🔧 **Método 2: Configuración Manual del PATH**

### **Si Node.js está instalado pero no funciona:**

#### **Paso 1: Encontrar la Ruta de Node.js**
Buscar en estas ubicaciones:
- `C:\Program Files\nodejs\`
- `C:\Program Files (x86)\nodejs\`
- `C:\Users\[TuUsuario]\AppData\Roaming\npm\`

#### **Paso 2: Agregar al PATH**

**Opción A: Interfaz Gráfica**
1. Presionar `Win + R`
2. Escribir `sysdm.cpl` y presionar Enter
3. Ir a pestaña "Opciones avanzadas"
4. Clic en "Variables de entorno"
5. En "Variables del sistema", buscar "Path"
6. Clic en "Editar"
7. Clic en "Nuevo"
8. Agregar la ruta: `C:\Program Files\nodejs\`
9. Clic "Aceptar" en todas las ventanas

**Opción B: PowerShell (Como Administrador)**
```powershell
# Agregar Node.js al PATH permanentemente
$env:PATH += ";C:\Program Files\nodejs\"
[Environment]::SetEnvironmentVariable("PATH", $env:PATH, [EnvironmentVariableTarget]::Machine)
```

#### **Paso 3: Reiniciar Terminal**
1. Cerrar todas las ventanas de CMD/PowerShell
2. Abrir nueva ventana
3. Probar: `node --version`

---

## 🚀 **Método 3: Usar Ruta Completa (Temporal)**

Si no quieres modificar el PATH, puedes usar la ruta completa:

```cmd
# En lugar de: node setup-sqlite.js
# Usar:
"C:\Program Files\nodejs\node.exe" setup-sqlite.js

# En lugar de: npm install
# Usar:
"C:\Program Files\nodejs\npm.cmd" install
```

---

## 🔍 **Solución de Problemas**

### **Error: "node no se reconoce"**
1. Verificar que Node.js esté instalado
2. Verificar la ruta en el PATH
3. Reiniciar la terminal
4. Reiniciar el sistema si es necesario

### **Error: "npm no se reconoce"**
1. npm viene con Node.js
2. Verificar que ambas rutas estén en PATH:
   - `C:\Program Files\nodejs\`
   - `C:\Users\[Usuario]\AppData\Roaming\npm\`

### **Verificar PATH Actual**
```cmd
echo %PATH%
```
Debe incluir la ruta de Node.js

---

## 🎯 **Pasos Rápidos para Tu Caso**

### **Opción 1: Reinstalar Node.js (Más Fácil)**
1. Descargar desde https://nodejs.org/
2. Ejecutar instalador
3. **Marcar "Add to PATH"**
4. Reiniciar terminal
5. Probar: `node --version`

### **Opción 2: Usar Ruta Completa**
```cmd
# Buscar Node.js
dir "C:\Program Files\nodejs\node.exe"

# Si existe, usar:
"C:\Program Files\nodejs\node.exe" setup-sqlite.js
```

### **Opción 3: Usar el Demo HTML**
Mientras configuras Node.js, puedes usar:
- `instituto-belleza-demo-completo.html`
- `demo.html`
- `frontend-only-demo.html`

---

## ✅ **Una Vez Configurado Node.js**

```cmd
# Verificar que funciona
node --version
npm --version

# Ejecutar la aplicación
node setup-sqlite.js
```

## 🆘 **Si Nada Funciona**

1. **Usar los demos HTML** (funcionan sin Node.js)
2. **Instalar Node Version Manager (nvm-windows)**:
   - Descargar desde: https://github.com/coreybutler/nvm-windows
   - Instalar y usar: `nvm install lts` y `nvm use lts`

¡Una vez configurado Node.js, podrás ejecutar la aplicación completa! 🚀