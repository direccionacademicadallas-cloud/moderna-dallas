#!/usr/bin/env node

const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('🧪 Prueba del Entorno Local\n');

// Función para hacer peticiones HTTP
function makeRequest(url, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Timeout'));
    }, timeout);

    http.get(url, (res) => {
      clearTimeout(timer);
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          data: data
        });
      });
    }).on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

async function testSetup() {
  console.log('📋 Verificando configuración...\n');

  // Verificar archivos de entorno
  const backendEnv = path.join(__dirname, '../backend/.env');
  const frontendEnv = path.join(__dirname, '../frontend/.env');
  
  console.log('📁 Archivos de configuración:');
  console.log(`   Backend .env: ${fs.existsSync(backendEnv) ? '✅' : '❌'}`);
  console.log(`   Frontend .env: ${fs.existsSync(frontendEnv) ? '✅' : '❌'}`);

  // Verificar node_modules
  const backendModules = path.join(__dirname, '../backend/node_modules');
  const frontendModules = path.join(__dirname, '../frontend/node_modules');
  
  console.log('\n📦 Dependencias instaladas:');
  console.log(`   Backend: ${fs.existsSync(backendModules) ? '✅' : '❌'}`);
  console.log(`   Frontend: ${fs.existsSync(frontendModules) ? '✅' : '❌'}`);

  // Probar conexión al backend
  console.log('\n🔗 Probando conexiones...');
  
  try {
    console.log('   Probando backend (http://localhost:5000/api/health)...');
    const backendResponse = await makeRequest('http://localhost:5000/api/health');
    if (backendResponse.statusCode === 200) {
      console.log('   ✅ Backend respondiendo correctamente');
      console.log(`   📊 Respuesta: ${backendResponse.data.substring(0, 100)}...`);
    } else {
      console.log(`   ⚠️  Backend responde con código: ${backendResponse.statusCode}`);
    }
  } catch (error) {
    console.log('   ❌ Backend no disponible');
    console.log('   💡 Asegúrate de que el backend esté ejecutándose: cd backend && npm run dev');
  }

  try {
    console.log('   Probando frontend (http://localhost:3000)...');
    const frontendResponse = await makeRequest('http://localhost:3000');
    if (frontendResponse.statusCode === 200) {
      console.log('   ✅ Frontend respondiendo correctamente');
    } else {
      console.log(`   ⚠️  Frontend responde con código: ${frontendResponse.statusCode}`);
    }
  } catch (error) {
    console.log('   ❌ Frontend no disponible');
    console.log('   💡 Asegúrate de que el frontend esté ejecutándose: cd frontend && npm run dev');
  }

  console.log('\n📋 Resumen de la prueba:');
  console.log('   Si ambos servicios están disponibles, la aplicación está lista para usar');
  console.log('   Si algún servicio no responde, sigue las instrucciones de configuración');
  
  console.log('\n🌐 URLs de la aplicación:');
  console.log('   Frontend: http://localhost:3000');
  console.log('   Backend API: http://localhost:5000/api');
  console.log('   Health Check: http://localhost:5000/api/health');
  console.log('   Métricas: http://localhost:5000/api/metrics');
}

testSetup().catch(console.error);