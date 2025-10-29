#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎨 Preparando MODERNA DALLAS para Render deployment...\n');

// 1. Verificar que Prisma esté configurado para PostgreSQL
const schemaPath = 'backend/prisma/schema.prisma';
let schema = fs.readFileSync(schemaPath, 'utf8');

if (schema.includes('provider = "postgresql"')) {
  console.log('✅ Prisma configurado para PostgreSQL');
} else {
  console.log('🔧 Configurando Prisma para PostgreSQL...');
  schema = schema.replace(/provider = ".*"/, 'provider = "postgresql"');
  fs.writeFileSync(schemaPath, schema);
  console.log('✅ Prisma actualizado a PostgreSQL');
}

// 2. Crear render.yaml para configuración automática
const renderConfig = {
  services: [
    {
      type: "web",
      name: "moderna-dallas-app",
      env: "node",
      buildCommand: "npm run build:production",
      startCommand: "npm run start:production",
      envVars: [
        {
          key: "NODE_ENV",
          value: "production"
        },
        {
          key: "HOST",
          value: "0.0.0.0"
        }
      ]
    }
  ],
  databases: [
    {
      name: "moderna-dallas-db",
      databaseName: "moderna_dallas",
      user: "moderna_user"
    }
  ]
};

fs.writeFileSync('render.yaml', `# Render configuration for MODERNA DALLAS
# This file helps Render understand how to deploy your app

services:
  - type: web
    name: moderna-dallas-app
    env: node
    buildCommand: npm run build:production
    startCommand: npm run start:production
    envVars:
      - key: NODE_ENV
        value: production
      - key: HOST
        value: 0.0.0.0

databases:
  - name: moderna-dallas-db
    databaseName: moderna_dallas
    user: moderna_user
`);

console.log('✅ render.yaml creado');

// 3. Verificar scripts en package.json
const packageJsonPath = 'package.json';
let packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const requiredScripts = {
  "build:production": "npm run build:backend && npm run build:frontend",
  "build:backend": "cd backend && npm ci && npm run build",
  "build:frontend": "cd frontend && npm ci && npm run build",
  "start:production": "cd backend && npm start"
};

let scriptsUpdated = false;
for (const [script, command] of Object.entries(requiredScripts)) {
  if (!packageJson.scripts || packageJson.scripts[script] !== command) {
    if (!packageJson.scripts) packageJson.scripts = {};
    packageJson.scripts[script] = command;
    scriptsUpdated = true;
  }
}

if (scriptsUpdated) {
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  console.log('✅ Scripts de package.json actualizados');
} else {
  console.log('✅ Scripts de package.json ya están configurados');
}

// 4. Crear archivo de variables de entorno para Render
const envTemplate = `# Variables de entorno para Render
# Copia estas variables en Render Dashboard

# Variables obligatorias (usar las que generaste antes)
JWT_SECRET=ModernaDallas2024_JWT_Uf5cEOoeEJmlv7fJVoEbWXitDj9sLBgisorUbmNV
SESSION_SECRET=ModernaDallas2024_SESSION_yoSzL7fGP8yE1Wz7UT4WVWiMvH8M6zZxr0D3gZTv
NODE_ENV=production
HOST=0.0.0.0

# Variable automática (Render la configura cuando creas PostgreSQL)
# DATABASE_URL=<Render lo proporciona automáticamente>

# Variables opcionales (Google OAuth)
# GOOGLE_CLIENT_ID=tu_google_client_id
# GOOGLE_CLIENT_SECRET=tu_google_client_secret
`;

fs.writeFileSync('.env.render', envTemplate);
console.log('✅ Template de variables para Render creado');

// 5. Actualizar .gitignore
let gitignore = '';
if (fs.existsSync('.gitignore')) {
  gitignore = fs.readFileSync('.gitignore', 'utf8');
}

const gitignoreAdditions = `
# Render
.env.render
render.yaml

# Production builds
backend/dist/
frontend/dist/
`;

if (!gitignore.includes('# Render')) {
  gitignore += gitignoreAdditions;
  fs.writeFileSync('.gitignore', gitignore);
  console.log('✅ .gitignore actualizado');
}

console.log('\n🎉 ¡Configuración para Render completada!');
console.log('\n📋 Próximos pasos:');
console.log('1. Subir código a GitHub (si no lo tienes)');
console.log('2. Crear cuenta en Render: https://render.com');
console.log('3. Crear PostgreSQL database');
console.log('4. Crear Web Service conectado a tu repositorio');
console.log('5. Configurar variables de entorno');
console.log('6. ¡Deploy automático!');
console.log('\n📖 Guía completa: RENDER_DEPLOYMENT_PASO_A_PASO.md');
console.log('\n🔗 Tu app estará disponible en: https://moderna-dallas-app.onrender.com');