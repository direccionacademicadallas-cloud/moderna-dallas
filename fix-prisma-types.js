#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Arreglando tipos de Prisma...\n');

try {
  // Ir al directorio backend
  process.chdir('backend');
  
  console.log('📦 Paso 1: Instalando dependencias...');
  execSync('npm install', { stdio: 'inherit' });

  console.log('\n🗄️  Paso 2: Generando cliente de Prisma...');
  execSync('npx prisma generate', { stdio: 'inherit' });

  console.log('\n✅ Cliente de Prisma generado exitosamente!');
  console.log('\nAhora puedes ejecutar:');
  console.log('npx prisma db push');
  console.log('npx prisma db seed');

} catch (error) {
  console.error('\n❌ Error:', error.message);
  
  console.log('\n🔧 Solución manual:');
  console.log('1. cd backend');
  console.log('2. npm install');
  console.log('3. npx prisma generate');
  console.log('4. npx prisma db push');
  console.log('5. npx prisma db seed');
}