#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚂 Configurando MODERNA DALLAS para Railway deployment...\n');

// 1. Crear railway.json
const railwayConfig = {
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm run start:production",
    "healthcheckPath": "/api/health",
    "healthcheckTimeout": 100,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
};

fs.writeFileSync('railway.json', JSON.stringify(railwayConfig, null, 2));
console.log('✅ railway.json creado');

// 2. Actualizar package.json principal
const packageJsonPath = 'package.json';
let packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

packageJson.scripts = {
  ...packageJson.scripts,
  "build:production": "npm run build:backend && npm run build:frontend",
  "build:backend": "cd backend && npm ci && npm run build",
  "build:frontend": "cd frontend && npm ci && npm run build",
  "start:production": "cd backend && npm start",
  "railway:setup": "npm install && npm run build:production"
};

// Agregar engines para especificar versión de Node
packageJson.engines = {
  "node": ">=18.0.0",
  "npm": ">=9.0.0"
};

fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
console.log('✅ package.json actualizado');

// 3. Crear Procfile para Railway
const procfile = `web: npm run start:production`;
fs.writeFileSync('Procfile', procfile);
console.log('✅ Procfile creado');

// 4. Actualizar backend package.json
const backendPackagePath = 'backend/package.json';
let backendPackage = JSON.parse(fs.readFileSync(backendPackagePath, 'utf8'));

backendPackage.scripts = {
  ...backendPackage.scripts,
  "start": "node dist/index.js",
  "build": "tsc && npx prisma generate"
};

fs.writeFileSync(backendPackagePath, JSON.stringify(backendPackage, null, 2));
console.log('✅ Backend package.json actualizado');

// 5. Crear variables de entorno para Railway
const envTemplate = `# Variables de entorno para Railway
# Copia estas variables en Railway Dashboard

# Base de datos (Railway la proporciona automáticamente)
DATABASE_URL=\${{Railway.DATABASE_URL}}

# JWT y Sesiones (genera valores seguros)
JWT_SECRET=tu_jwt_secret_super_seguro_aqui
SESSION_SECRET=tu_session_secret_super_seguro_aqui

# URLs (Railway las proporciona automáticamente)
FRONTEND_URL=\${{Railway.RAILWAY_PUBLIC_DOMAIN}}
BACKEND_URL=\${{Railway.RAILWAY_PUBLIC_DOMAIN}}

# Puerto (Railway lo asigna automáticamente)
PORT=\${{Railway.PORT}}

# Entorno
NODE_ENV=production

# OAuth Google (opcional - configura si necesitas login con Google)
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret

# Host
HOST=0.0.0.0`;

fs.writeFileSync('railway.env.template', envTemplate);
console.log('✅ Template de variables de entorno creado');

// 6. Actualizar .gitignore
let gitignore = '';
if (fs.existsSync('.gitignore')) {
  gitignore = fs.readFileSync('.gitignore', 'utf8');
}

const gitignoreAdditions = `
# Railway
.railway/
railway.env.template

# Production builds
backend/dist/
frontend/dist/
`;

if (!gitignore.includes('# Railway')) {
  gitignore += gitignoreAdditions;
  fs.writeFileSync('.gitignore', gitignore);
  console.log('✅ .gitignore actualizado');
}

// 7. Crear script de configuración de base de datos para Railway
const dbSetupScript = `#!/usr/bin/env node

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
}`;

fs.writeFileSync('scripts/setup-railway-db.js', dbSetupScript);
console.log('✅ Script de configuración de BD creado');

console.log('\n🎉 ¡Configuración completada!');
console.log('\n📋 Próximos pasos:');
console.log('1. Instalar Railway CLI: npm install -g @railway/cli');
console.log('2. Hacer login: railway login');
console.log('3. Crear proyecto: railway init');
console.log('4. Agregar PostgreSQL: railway add postgresql');
console.log('5. Configurar variables de entorno en Railway Dashboard');
console.log('6. Deploy: railway up');
console.log('\n🔗 Después del deploy tendrás una URL pública como:');
console.log('   https://tu-app.railway.app');