#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting deployment process...\n');

const deploymentType = process.argv[2] || 'staging';
const validTypes = ['staging', 'production'];

if (!validTypes.includes(deploymentType)) {
    console.error(`❌ Invalid deployment type: ${deploymentType}`);
    console.error(`Valid types: ${validTypes.join(', ')}`);
    process.exit(1);
}

console.log(`📋 Deployment type: ${deploymentType}`);

try {
    // Pre-deployment checks
    console.log('🔍 Running pre-deployment checks...');

    // Check if build exists
    const backendBuild = path.join(__dirname, '../backend/dist');
    const frontendBuild = path.join(__dirname, '../frontend/dist');

    if (!fs.existsSync(backendBuild)) {
        console.log('🏗️  Backend build not found, building...');
        execSync('node scripts/build.js', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
    }

    if (!fs.existsSync(frontendBuild)) {
        console.log('🏗️  Frontend build not found, building...');
        execSync('node scripts/build.js', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
    }

    // Run tests
    console.log('🧪 Running tests...');
    execSync('node scripts/run-all-tests.js', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });

    // Database migration (production only)
    if (deploymentType === 'production') {
        console.log('🗄️  Running database migrations...');
        execSync('npx prisma migrate deploy', {
            cwd: path.join(__dirname, '../backend'),
            stdio: 'inherit',
            env: { ...process.env, NODE_ENV: 'production' }
        });
    }

    // Create deployment package
    console.log('📦 Creating deployment package...');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const packageName = `instituto-belleza-${deploymentType}-${timestamp}.tar.gz`;

    execSync(`tar -czf ${packageName} --exclude=node_modules --exclude=.git --exclude=*.log backend/dist frontend/dist backend/package.json backend/prisma scripts/start-production.js`, {
        cwd: path.join(__dirname, '..'),
        stdio: 'inherit'
    });

    console.log(`\n✅ Deployment package created: ${packageName}`);
    console.log('\n📋 Next steps:');
    console.log('1. Upload the package to your server');
    console.log('2. Extract: tar -xzf ' + packageName);
    console.log('3. Install production dependencies: npm ci --production');
    console.log('4. Start the application: node scripts/start-production.js');

} catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    process.exit(1);
}