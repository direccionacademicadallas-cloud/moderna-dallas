#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting production build process...\n');

// Check if production environment files exist
const backendEnvProd = path.join(__dirname, '../backend/.env.production');
const frontendEnvProd = path.join(__dirname, '../frontend/.env.production');

if (!fs.existsSync(backendEnvProd)) {
  console.warn('⚠️  Warning: backend/.env.production not found. Using .env.production.example as reference.');
}

if (!fs.existsSync(frontendEnvProd)) {
  console.warn('⚠️  Warning: frontend/.env.production not found. Using .env.production.example as reference.');
}

try {
  // Install dependencies
  console.log('📦 Installing backend dependencies...');
  execSync('npm ci', { cwd: path.join(__dirname, '../backend'), stdio: 'inherit' });
  
  console.log('📦 Installing frontend dependencies...');
  execSync('npm ci', { cwd: path.join(__dirname, '../frontend'), stdio: 'inherit' });

  // Generate Prisma client
  console.log('🔧 Generating Prisma client...');
  execSync('npx prisma generate', { cwd: path.join(__dirname, '../backend'), stdio: 'inherit' });

  // Build backend
  console.log('🏗️  Building backend...');
  execSync('npm run build', { cwd: path.join(__dirname, '../backend'), stdio: 'inherit' });

  // Build frontend
  console.log('🏗️  Building frontend...');
  execSync('npm run build', { cwd: path.join(__dirname, '../frontend'), stdio: 'inherit' });

  console.log('\n✅ Build completed successfully!');
  console.log('📁 Backend build: backend/dist/');
  console.log('📁 Frontend build: frontend/dist/');

} catch (error) {
  console.error('\n❌ Build failed:', error.message);
  process.exit(1);
}