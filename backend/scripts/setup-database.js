const { execSync } = require('child_process');
const path = require('path');

console.log('🔄 Setting up database...');

try {
  // Generate Prisma client
  console.log('📦 Generating Prisma client...');
  execSync('npx prisma generate', { 
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });

  // Push database schema (creates tables if they don't exist)
  console.log('🗄️  Pushing database schema...');
  execSync('npx prisma db push', { 
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });

  // Run seed
  console.log('🌱 Seeding database...');
  execSync('npm run db:seed', { 
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });

  console.log('✅ Database setup completed successfully!');
} catch (error) {
  console.error('❌ Database setup failed:', error.message);
  process.exit(1);
}