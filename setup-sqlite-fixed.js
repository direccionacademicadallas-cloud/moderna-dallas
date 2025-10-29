#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando Instituto de Belleza con SQLite (Versión Corregida)\n');

try {
  // Verificar que estamos en el directorio correcto
  if (!fs.existsSync('backend') || !fs.existsSync('frontend')) {
    console.error('❌ Error: Ejecuta este script desde la raíz del proyecto');
    process.exit(1);
  }

  console.log('📦 Paso 1: Instalando dependencias del proyecto principal...');
  try {
    execSync('npm install', { stdio: 'inherit' });
  } catch (error) {
    console.log('⚠️  Continuando sin instalar dependencias principales...');
  }

  console.log('\n📦 Paso 2: Instalando dependencias del backend...');
  execSync('npm install', { cwd: 'backend', stdio: 'inherit' });

  console.log('\n📦 Paso 3: Instalando dependencias del frontend...');
  execSync('npm install', { cwd: 'frontend', stdio: 'inherit' });

  console.log('\n🗄️  Paso 4: Generando cliente de Prisma...');
  execSync('npx prisma generate', { cwd: 'backend', stdio: 'inherit' });

  console.log('\n🗄️  Paso 5: Creando base de datos SQLite...');
  execSync('npx prisma db push', { cwd: 'backend', stdio: 'inherit' });

  console.log('\n🌱 Paso 6: Poblando base de datos con datos de ejemplo...');
  execSync('npx prisma db seed', { cwd: 'backend', stdio: 'inherit' });

  console.log('\n✅ ¡Configuración completada exitosamente!');
  console.log('\n📋 Próximos pasos:');
  console.log('');
  console.log('1. 🚀 Ejecutar el backend:');
  console.log('   cd backend');
  console.log('   npm run dev');
  console.log('');
  console.log('2. 🎨 Ejecutar el frontend (en otra terminal):');
  console.log('   cd frontend');
  console.log('   npm run dev');
  console.log('');
  console.log('3. 🌐 Abrir en el navegador:');
  console.log('   Frontend: http://localhost:3000');
  console.log('   Backend API: http://localhost:5000/api/health');
  console.log('');
  console.log('👤 Usuarios de prueba:');
  console.log('   • admin@instituto.com (Administrador)');
  console.log('   • supervisor@instituto.com (Supervisor)');
  console.log('   • instructor@instituto.com (Instructor)');
  console.log('');
  console.log('🗄️  Base de datos SQLite creada en: backend/dev.db');
  console.log('📊 Para ver la base de datos: cd backend && npx prisma studio');

} catch (error) {
  console.error('\n❌ Error durante la configuración:', error.message);
  console.log('\n🔧 Soluciones posibles:');
  console.log('1. Verificar que Node.js esté instalado: node --version');
  console.log('2. Verificar que npm esté instalado: npm --version');
  console.log('3. Ejecutar desde la raíz del proyecto');
  console.log('4. Verificar permisos de escritura en el directorio');
  console.log('5. Si el error es de enums, ya está solucionado en esta versión');
  process.exit(1);
}