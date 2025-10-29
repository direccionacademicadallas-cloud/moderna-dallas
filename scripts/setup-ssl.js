#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔒 SSL Certificate Setup Script\n');

const domain = process.argv[2];
const certType = process.argv[3] || 'self-signed';

if (!domain) {
  console.error('❌ Usage: node scripts/setup-ssl.js <domain> [cert-type]');
  console.error('   cert-type: self-signed (default) | letsencrypt');
  process.exit(1);
}

const sslDir = path.join(__dirname, '../ssl');

// Create SSL directory if it doesn't exist
if (!fs.existsSync(sslDir)) {
  fs.mkdirSync(sslDir, { recursive: true });
}

try {
  if (certType === 'self-signed') {
    console.log('🔧 Generating self-signed certificate...');
    console.log('⚠️  Note: Self-signed certificates should only be used for development/testing');
    
    // Generate private key
    execSync(`openssl genrsa -out ${sslDir}/${domain}.key 2048`, { stdio: 'inherit' });
    
    // Generate certificate signing request
    execSync(`openssl req -new -key ${sslDir}/${domain}.key -out ${sslDir}/${domain}.csr -subj "/C=US/ST=State/L=City/O=Organization/CN=${domain}"`, { stdio: 'inherit' });
    
    // Generate self-signed certificate
    execSync(`openssl x509 -req -days 365 -in ${sslDir}/${domain}.csr -signkey ${sslDir}/${domain}.key -out ${sslDir}/${domain}.crt`, { stdio: 'inherit' });
    
    console.log(`✅ Self-signed certificate generated for ${domain}`);
    console.log(`📁 Certificate: ssl/${domain}.crt`);
    console.log(`🔑 Private key: ssl/${domain}.key`);
    
  } else if (certType === 'letsencrypt') {
    console.log('🔧 Setting up Let\'s Encrypt certificate...');
    console.log('📋 This requires certbot to be installed on your system');
    
    // Check if certbot is available
    try {
      execSync('which certbot', { stdio: 'pipe' });
    } catch (error) {
      console.error('❌ Certbot not found. Please install certbot first:');
      console.error('   Ubuntu/Debian: sudo apt install certbot');
      console.error('   CentOS/RHEL: sudo yum install certbot');
      console.error('   macOS: brew install certbot');
      process.exit(1);
    }
    
    console.log('🌐 Obtaining certificate from Let\'s Encrypt...');
    console.log('📋 Make sure your domain points to this server and port 80 is accessible');
    
    execSync(`certbot certonly --standalone -d ${domain} --agree-tos --register-unsafely-without-email`, { stdio: 'inherit' });
    
    // Copy certificates to our SSL directory
    execSync(`cp /etc/letsencrypt/live/${domain}/fullchain.pem ${sslDir}/${domain}.crt`, { stdio: 'inherit' });
    execSync(`cp /etc/letsencrypt/live/${domain}/privkey.pem ${sslDir}/${domain}.key`, { stdio: 'inherit' });
    
    console.log(`✅ Let's Encrypt certificate obtained for ${domain}`);
    console.log('📋 Certificate will auto-renew via certbot');
    
  } else {
    console.error(`❌ Unknown certificate type: ${certType}`);
    process.exit(1);
  }

  // Update environment file with SSL paths
  const envProdPath = path.join(__dirname, '../backend/.env.production');
  let envContent = '';
  
  if (fs.existsSync(envProdPath)) {
    envContent = fs.readFileSync(envProdPath, 'utf8');
  } else {
    envContent = fs.readFileSync(path.join(__dirname, '../backend/.env.production.example'), 'utf8');
  }
  
  // Update SSL paths in environment
  envContent = envContent.replace(/SSL_CERT_PATH=.*/, `SSL_CERT_PATH=${sslDir}/${domain}.crt`);
  envContent = envContent.replace(/SSL_KEY_PATH=.*/, `SSL_KEY_PATH=${sslDir}/${domain}.key`);
  
  fs.writeFileSync(envProdPath, envContent);
  
  console.log('\n📋 SSL Configuration completed:');
  console.log(`   Domain: ${domain}`);
  console.log(`   Certificate: ${sslDir}/${domain}.crt`);
  console.log(`   Private Key: ${sslDir}/${domain}.key`);
  console.log(`   Environment: backend/.env.production updated`);
  
  if (certType === 'letsencrypt') {
    console.log('\n🔄 To set up automatic renewal, add this to your crontab:');
    console.log('   0 12 * * * /usr/bin/certbot renew --quiet --post-hook "systemctl reload nginx"');
  }

} catch (error) {
  console.error('\n❌ SSL setup failed:', error.message);
  process.exit(1);
}