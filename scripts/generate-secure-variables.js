#!/usr/bin/env node

const crypto = require('crypto');

console.log('🔐 Generando variables de entorno seguras para MODERNA DALLAS...\n');

// Función para generar cadenas seguras
function generateSecureString(length = 64) {
  return crypto.randomBytes(length).toString('hex');
}

// Función para generar cadena legible
function generateReadableSecret(prefix, length = 32) {
  const randomPart = crypto.randomBytes(length).toString('base64')
    .replace(/[+/=]/g, '')
    .substring(0, length);
  return `${prefix}_${randomPart}`;
}

// Generar variables
const jwtSecret = generateReadableSecret('ModernaDallas2024_JWT', 40);
const sessionSecret = generateReadableSecret('ModernaDallas2024_SESSION', 40);

console.log('📋 Variables de entorno generadas:');
console.log('=' .repeat(60));
console.log();

console.log('🔑 VARIABLES OBLIGATORIAS (copia estas en Railway):');
console.log();
console.log(`JWT_SECRET=${jwtSecret}`);
console.log(`SESSION_SECRET=${sessionSecret}`);
console.log(`NODE_ENV=production`);
console.log(`HOST=0.0.0.0`);
console.log();

console.log('🔄 VARIABLES AUTOMÁTICAS (Railway las crea automáticamente):');
console.log();
console.log('DATABASE_URL=<Railway lo configura automáticamente>');
console.log('PORT=<Railway lo configura automáticamente>');
console.log('RAILWAY_PUBLIC_DOMAIN=<Railway lo configura automáticamente>');
console.log();

console.log('🔑 VARIABLES OPCIONALES (solo si quieres login con Google):');
console.log();
console.log('GOOGLE_CLIENT_ID=tu_google_client_id_aqui');
console.log('GOOGLE_CLIENT_SECRET=tu_google_client_secret_aqui');
console.log();

console.log('=' .repeat(60));
console.log();

console.log('📝 INSTRUCCIONES:');
console.log();
console.log('1. Ejecuta: railway open');
console.log('2. Ve a "Variables" en el menú lateral');
console.log('3. Clic en "New Variable" para cada una:');
console.log();
console.log('   Name: JWT_SECRET');
console.log(`   Value: ${jwtSecret}`);
console.log();
console.log('   Name: SESSION_SECRET');
console.log(`   Value: ${sessionSecret}`);
console.log();
console.log('   Name: NODE_ENV');
console.log('   Value: production');
console.log();
console.log('   Name: HOST');
console.log('   Value: 0.0.0.0');
console.log();

console.log('4. Después ejecuta: railway up');
console.log();

console.log('⚠️  IMPORTANTE:');
console.log('- Guarda estas variables en un lugar seguro');
console.log('- NO las compartas públicamente');
console.log('- NO las subas a GitHub');
console.log();

console.log('🎯 COMANDOS RAILWAY PARA AGREGAR VARIABLES:');
console.log();
console.log('Alternativamente, puedes usar estos comandos:');
console.log();
console.log(`railway variables set JWT_SECRET="${jwtSecret}"`);
console.log(`railway variables set SESSION_SECRET="${sessionSecret}"`);
console.log('railway variables set NODE_ENV="production"');
console.log('railway variables set HOST="0.0.0.0"');
console.log();

console.log('✅ ¡Variables generadas exitosamente!');
console.log('🚀 Ahora puedes continuar con el deployment en Railway.');

// Crear archivo con las variables para referencia
const variablesContent = `# Variables de entorno para MODERNA DALLAS
# Generadas el: ${new Date().toLocaleString()}
# 
# IMPORTANTE: NO subir este archivo a GitHub
# Solo para referencia local

# Variables obligatorias
JWT_SECRET=${jwtSecret}
SESSION_SECRET=${sessionSecret}
NODE_ENV=production
HOST=0.0.0.0

# Variables automáticas (Railway las configura)
# DATABASE_URL=<Railway lo configura automáticamente>
# PORT=<Railway lo configura automáticamente>
# RAILWAY_PUBLIC_DOMAIN=<Railway lo configura automáticamente>

# Variables opcionales (Google OAuth)
# GOOGLE_CLIENT_ID=tu_google_client_id_aqui
# GOOGLE_CLIENT_SECRET=tu_google_client_secret_aqui
`;

require('fs').writeFileSync('.env.railway.generated', variablesContent);
console.log();
console.log('📄 Variables guardadas en: .env.railway.generated');
console.log('   (Solo para tu referencia - NO subir a GitHub)');