#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando que MODERNA DALLAS esté listo para Railway...\n');

let allGood = true;

// 1. Verificar archivos necesarios
const requiredFiles = [
  'railway.json',
  'Procfile',
  'package.json',
  'backend/package.json',
  'frontend/package.json',
  'backend/prisma/schema.prisma'
];

console.log('📁 Verificando archivos necesarios:');
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} - FALTA`);
    allGood = false;
  }
});

// 2. Verificar package.json principal
console.log('\n📦 Verificando package.json principal:');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  const requiredScripts = [
    'build:production',
    'build:backend', 
    'build:frontend',
    'start:production'
  ];
  
  requiredScripts.forEach(script => {
    if (packageJson.scripts && packageJson.scripts[script]) {
      console.log(`  ✅ Script: ${script}`);
    } else {
      console.log(`  ❌ Script faltante: ${script}`);
      allGood = false;
    }
  });
  
  if (packageJson.engines && packageJson.engines.node) {
    console.log(`  ✅ Node version especificada: ${packageJson.engines.node}`);
  } else {
    console.log(`  ⚠️  Node version no especificada (recomendado)`);
  }
} catch (error) {
  console.log(`  ❌ Error leyendo package.json: ${error.message}`);
  allGood = false;
}

// 3. Verificar backend package.json
console.log('\n🔧 Verificando backend package.json:');
try {
  const backendPackage = JSON.parse(fs.readFileSync('backend/package.json', 'utf8'));
  
  if (backendPackage.scripts && backendPackage.scripts.start) {
    console.log(`  ✅ Script start: ${backendPackage.scripts.start}`);
  } else {
    console.log(`  ❌ Script start faltante en backend`);
    allGood = false;
  }
  
  if (backendPackage.scripts && backendPackage.scripts.build) {
    console.log(`  ✅ Script build: ${backendPackage.scripts.build}`);
  } else {
    console.log(`  ❌ Script build faltante en backend`);
    allGood = false;
  }
} catch (error) {
  console.log(`  ❌ Error leyendo backend/package.json: ${error.message}`);
  allGood = false;
}

// 4. Verificar configuración de Prisma
console.log('\n🗄️ Verificando configuración de Prisma:');
try {
  const schema = fs.readFileSync('backend/prisma/schema.prisma', 'utf8');
  
  if (schema.includes('provider = "postgresql"')) {
    console.log(`  ✅ Configurado para PostgreSQL`);
  } else if (schema.includes('provider = "mysql"')) {
    console.log(`  ✅ Configurado para MySQL`);
  } else if (schema.includes('provider = "sqlite"')) {
    console.log(`  ⚠️  Configurado para SQLite (cambiar a MySQL o PostgreSQL para Railway)`);
  } else {
    console.log(`  ❌ Provider de base de datos no encontrado`);
    allGood = false;
  }
  
  if (schema.includes('env("DATABASE_URL")')) {
    console.log(`  ✅ Usa DATABASE_URL de variables de entorno`);
  } else {
    console.log(`  ❌ No usa DATABASE_URL de variables de entorno`);
    allGood = false;
  }
} catch (error) {
  console.log(`  ❌ Error leyendo schema.prisma: ${error.message}`);
  allGood = false;
}

// 5. Verificar .gitignore
console.log('\n🙈 Verificando .gitignore:');
try {
  const gitignore = fs.readFileSync('.gitignore', 'utf8');
  
  const shouldIgnore = [
    'node_modules',
    '.env',
    'dist/',
    'backend/dist/'
  ];
  
  shouldIgnore.forEach(item => {
    if (gitignore.includes(item)) {
      console.log(`  ✅ Ignora: ${item}`);
    } else {
      console.log(`  ⚠️  No ignora: ${item} (recomendado)`);
    }
  });
} catch (error) {
  console.log(`  ⚠️  .gitignore no encontrado`);
}

// 6. Verificar estructura de directorios
console.log('\n📂 Verificando estructura de directorios:');
const requiredDirs = [
  'backend/src',
  'frontend/src',
  'backend/prisma',
  'scripts'
];

requiredDirs.forEach(dir => {
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
    console.log(`  ✅ ${dir}/`);
  } else {
    console.log(`  ❌ ${dir}/ - FALTA`);
    allGood = false;
  }
});

// Resultado final
console.log('\n' + '='.repeat(50));
if (allGood) {
  console.log('🎉 ¡TODO LISTO PARA RAILWAY!');
  console.log('\n📋 Próximos pasos:');
  console.log('1. railway login');
  console.log('2. railway init');
  console.log('3. railway add postgresql');
  console.log('4. Configurar variables de entorno en Railway Dashboard');
  console.log('5. railway up');
  console.log('\n🔗 Consulta: DEPLOYMENT_RAILWAY_PASO_A_PASO.md');
} else {
  console.log('❌ HAY PROBLEMAS QUE RESOLVER');
  console.log('\n🔧 Ejecuta primero:');
  console.log('node scripts/setup-railway-deployment.js');
  console.log('\nLuego vuelve a ejecutar este script.');
}
console.log('='.repeat(50));