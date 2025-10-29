#!/usr/bin/env node

// Script para configurar la base de datos en Railway
const { execSync } = require('child_process');

console.log('🗄️ Configurando base de datos en Railway...');

try {
  // Generar cliente Prisma
  console.log('📦 Generando cliente Prisma...');
  execSync('npx prisma generate', { stdio: 'inherit', cwd: 'backend' });
  
  // Aplicar migraciones
  console.log('🔄 Aplicando migraciones...');
  execSync('npx prisma db push', { stdio: 'inherit', cwd: 'backend' });
  
  // Poblar base de datos
  console.log('🌱 Poblando base de datos...');
  execSync('npx prisma db seed', { stdio: 'inherit', cwd: 'backend' });
  
  console.log('✅ Base de datos configurada correctamente');
} catch (error) {
  console.error('❌ Error configurando base de datos:', error.message);
  process.exit(1);
}