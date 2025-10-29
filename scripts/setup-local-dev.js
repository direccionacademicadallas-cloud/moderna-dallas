#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Configuración del Entorno de Desarrollo Local\n');

// Verificar Node.js y npm
console.log('📋 Verificando requisitos del sistema...');
try {
  const nodeVersion = process.version;
  console.log(`✅ Node.js: ${nodeVersion}`);
  
  if (parseInt(nodeVersion.slice(1)) < 18) {
    console.warn('⚠️  Se recomienda Node.js 18 o superior');
  }
} catch (error) {
  console.error('❌ Node.js no encontrado');
  process.exit(1);
}

// Verificar archivos de entorno
console.log('\n📋 Verificando archivos de configuración...');

const backendEnv = path.join(__dirname, '../backend/.env');
const frontendEnv = path.join(__dirname, '../frontend/.env');

if (fs.existsSync(backendEnv)) {
  console.log('✅ Backend .env encontrado');
} else {
  console.log('⚠️  Backend .env no encontrado - creando desde ejemplo...');
  const exampleContent = fs.readFileSync(path.join(__dirname, '../backend/.env.example'), 'utf8');
  fs.writeFileSync(backendEnv, exampleContent);
}

if (fs.existsSync(frontendEnv)) {
  console.log('✅ Frontend .env encontrado');
} else {
  console.log('⚠️  Frontend .env no encontrado - creando desde ejemplo...');
  const exampleContent = fs.readFileSync(path.join(__dirname, '../frontend/.env.example'), 'utf8');
  fs.writeFileSync(frontendEnv, exampleContent);
}

console.log('\n📋 Próximos pasos para ejecutar la aplicación:');
console.log('');
console.log('1. 🗄️  Configurar PostgreSQL:');
console.log('   - Instalar PostgreSQL si no está instalado');
console.log('   - Crear base de datos: createdb instituto_belleza_dev');
console.log('   - Actualizar DATABASE_URL en backend/.env con tus credenciales');
console.log('');
console.log('2. 📦 Instalar dependencias:');
console.log('   npm install');
console.log('   cd backend && npm install');
console.log('   cd ../frontend && npm install');
console.log('');
console.log('3. 🗄️  Configurar base de datos:');
console.log('   cd backend');
console.log('   npx prisma generate');
console.log('   npx prisma db push');
console.log('   npx prisma db seed');
console.log('');
console.log('4. 🚀 Ejecutar la aplicación:');
console.log('   # En una terminal:');
console.log('   cd backend && npm run dev');
console.log('   ');
console.log('   # En otra terminal:');
console.log('   cd frontend && npm run dev');
console.log('');
console.log('5. 🌐 Abrir en el navegador:');
console.log('   Frontend: http://localhost:3000');
console.log('   Backend API: http://localhost:5000/api/health');
console.log('');
console.log('📋 Configuración OAuth de Google (opcional):');
console.log('   - Ir a Google Cloud Console');
console.log('   - Crear proyecto y habilitar Google+ API');
console.log('   - Crear credenciales OAuth 2.0');
console.log('   - Actualizar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en backend/.env');
console.log('');
console.log('🔧 Solución de problemas:');
console.log('   - Si hay errores de base de datos, verificar que PostgreSQL esté ejecutándose');
console.log('   - Si hay errores de puertos, verificar que 3000 y 5000 estén disponibles');
console.log('   - Para ver logs detallados, revisar la consola de cada terminal');

console.log('\n✅ Configuración completada. ¡Listo para desarrollar!');