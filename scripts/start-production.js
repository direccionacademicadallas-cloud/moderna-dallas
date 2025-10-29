#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Starting Instituto de Belleza application in production mode...\n');

// Check if production build exists
const backendBuild = path.join(__dirname, '../backend/dist/index.js');
if (!fs.existsSync(backendBuild)) {
  console.error('❌ Backend build not found. Please run build script first.');
  process.exit(1);
}

// Set production environment
process.env.NODE_ENV = 'production';

// Start the application
const app = spawn('node', [backendBuild], {
  cwd: path.join(__dirname, '../backend'),
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production'
  }
});

// Handle process events
app.on('error', (error) => {
  console.error('❌ Failed to start application:', error.message);
  process.exit(1);
});

app.on('close', (code) => {
  console.log(`\n📋 Application exited with code ${code}`);
  process.exit(code);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  app.kill('SIGTERM');
});

process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  app.kill('SIGINT');
});

console.log('✅ Application started successfully');
console.log('📋 Process ID:', app.pid);
console.log('🌐 Check application logs for server status');