#!/usr/bin/env node

const os = require('os');
const fs = require('fs');
const path = require('path');

console.log('🌐 Configurando acceso de red para MODERNA DALLAS...\n');

// Obtener IP local
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }
  return 'localhost';
}

const localIP = getLocalIP();

console.log('📍 Tu IP local es:', localIP);
console.log('\n🔧 Configurando servidores para acceso de red...\n');

// Configurar Vite para acceso de red
const viteConfigPath = path.join(__dirname, '../frontend/vite.config.ts');
let viteConfig = fs.readFileSync(viteConfigPath, 'utf8');

if (!viteConfig.includes('host: true')) {
  viteConfig = viteConfig.replace(
    'export default defineConfig({',
    `export default defineConfig({
  server: {
    host: true, // Permite acceso desde otros dispositivos
    port: 3000,
  },`
  );
  
  fs.writeFileSync(viteConfigPath, viteConfig);
  console.log('✅ Frontend configurado para acceso de red');
}

// Configurar backend para acceso de red
const backendEnvPath = path.join(__dirname, '../backend/.env');
let backendEnv = '';

if (fs.existsSync(backendEnvPath)) {
  backendEnv = fs.readFileSync(backendEnvPath, 'utf8');
}

// Actualizar o agregar configuración de host
if (!backendEnv.includes('HOST=')) {
  backendEnv += '\n# Configuración de red\nHOST=0.0.0.0\n';
} else {
  backendEnv = backendEnv.replace(/HOST=.*/g, 'HOST=0.0.0.0');
}

// Actualizar FRONTEND_URL para incluir IP local
if (!backendEnv.includes('FRONTEND_URL=')) {
  backendEnv += `FRONTEND_URL=http://${localIP}:3000\n`;
} else {
  backendEnv = backendEnv.replace(/FRONTEND_URL=.*/g, `FRONTEND_URL=http://${localIP}:3000`);
}

fs.writeFileSync(backendEnvPath, backendEnv);
console.log('✅ Backend configurado para acceso de red');

console.log('\n🎉 ¡Configuración completada!');
console.log('\n📱 Para acceder desde otros dispositivos:');
console.log(`   Frontend: http://${localIP}:3000`);
console.log(`   Backend:  http://${localIP}:5000`);
console.log('\n🔥 Ejecuta: npm run dev');
console.log('📲 Luego abre esas URLs en otros dispositivos en la misma red WiFi');

console.log('\n⚠️  Notas importantes:');
console.log('   • Todos los dispositivos deben estar en la misma red WiFi');
console.log('   • Asegúrate de que tu firewall permita las conexiones');
console.log('   • En Windows, puede aparecer un diálogo de firewall - acepta');