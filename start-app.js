#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Iniciando Instituto de Belleza...\n');

// Función para iniciar un proceso
function startProcess(command, args, cwd, name) {
  const process = spawn(command, args, {
    cwd: cwd,
    stdio: 'inherit',
    shell: true
  });

  process.on('error', (error) => {
    console.error(`❌ Error iniciando ${name}:`, error.message);
  });

  return process;
}

// Iniciar backend
console.log('🔧 Iniciando backend en puerto 5000...');
const backend = startProcess('npm', ['run', 'dev'], path.join(__dirname, 'backend'), 'backend');

// Esperar un poco antes de iniciar el frontend
setTimeout(() => {
  console.log('🎨 Iniciando frontend en puerto 3000...');
  const frontend = startProcess('npm', ['run', 'dev'], path.join(__dirname, 'frontend'), 'frontend');
  
  setTimeout(() => {
    console.log('\n✅ Aplicación iniciada!');
    console.log('🌐 URLs disponibles:');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend: http://localhost:5000/api/health');
    console.log('\n👤 Usuarios de prueba:');
    console.log('   • admin@instituto.com');
    console.log('   • supervisor@instituto.com');
    console.log('   • instructor@instituto.com');
    console.log('\n⏹️  Para detener: Ctrl+C');
  }, 3000);
}, 2000);

// Manejar cierre graceful
process.on('SIGINT', () => {
  console.log('\n🛑 Deteniendo aplicación...');
  backend.kill();
  process.exit(0);
});