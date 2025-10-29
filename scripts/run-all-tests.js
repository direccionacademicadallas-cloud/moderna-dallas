#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, cwd, description) {
  log(`\n🔄 ${description}...`, 'blue');
  try {
    execSync(command, { 
      cwd, 
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' }
    });
    log(`✅ ${description} completed successfully`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    return false;
  }
}

function checkCoverage(coveragePath, threshold = 70) {
  if (!fs.existsSync(coveragePath)) {
    log(`⚠️  Coverage file not found: ${coveragePath}`, 'yellow');
    return false;
  }

  try {
    const coverageData = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
    const { total } = coverageData;
    
    const metrics = ['lines', 'functions', 'branches', 'statements'];
    let allPassed = true;

    log('\n📊 Coverage Report:', 'cyan');
    metrics.forEach(metric => {
      const pct = total[metric].pct;
      const status = pct >= threshold ? '✅' : '❌';
      const color = pct >= threshold ? 'green' : 'red';
      log(`  ${status} ${metric}: ${pct}% (threshold: ${threshold}%)`, color);
      if (pct < threshold) allPassed = false;
    });

    return allPassed;
  } catch (error) {
    log(`❌ Error reading coverage data: ${error.message}`, 'red');
    return false;
  }
}

async function main() {
  log('🚀 Running comprehensive test suite for Instituto de Belleza', 'magenta');
  
  const rootDir = path.resolve(__dirname, '..');
  const backendDir = path.join(rootDir, 'backend');
  const frontendDir = path.join(rootDir, 'frontend');
  
  let allTestsPassed = true;
  const results = [];

  // Backend Tests
  log('\n🔧 Backend Testing Phase', 'cyan');
  
  // Backend linting
  const backendLint = runCommand('npm run lint', backendDir, 'Backend linting');
  results.push({ name: 'Backend Lint', passed: backendLint });
  if (!backendLint) allTestsPassed = false;

  // Backend type checking
  const backendTypeCheck = runCommand('npm run type-check', backendDir, 'Backend type checking');
  results.push({ name: 'Backend Type Check', passed: backendTypeCheck });
  if (!backendTypeCheck) allTestsPassed = false;

  // Backend unit tests
  const backendTests = runCommand('npm run test:coverage', backendDir, 'Backend unit tests');
  results.push({ name: 'Backend Tests', passed: backendTests });
  if (!backendTests) allTestsPassed = false;

  // Backend coverage check
  const backendCoveragePath = path.join(backendDir, 'coverage', 'coverage-summary.json');
  const backendCoverage = checkCoverage(backendCoveragePath);
  results.push({ name: 'Backend Coverage', passed: backendCoverage });
  if (!backendCoverage) allTestsPassed = false;

  // Frontend Tests
  log('\n🎨 Frontend Testing Phase', 'cyan');
  
  // Frontend linting
  const frontendLint = runCommand('npm run lint', frontendDir, 'Frontend linting');
  results.push({ name: 'Frontend Lint', passed: frontendLint });
  if (!frontendLint) allTestsPassed = false;

  // Frontend type checking
  const frontendTypeCheck = runCommand('npm run type-check', frontendDir, 'Frontend type checking');
  results.push({ name: 'Frontend Type Check', passed: frontendTypeCheck });
  if (!frontendTypeCheck) allTestsPassed = false;

  // Frontend unit tests
  const frontendTests = runCommand('npm run test:coverage', frontendDir, 'Frontend unit tests');
  results.push({ name: 'Frontend Tests', passed: frontendTests });
  if (!frontendTests) allTestsPassed = false;

  // Frontend coverage check
  const frontendCoveragePath = path.join(frontendDir, 'coverage', 'coverage-summary.json');
  const frontendCoverage = checkCoverage(frontendCoveragePath);
  results.push({ name: 'Frontend Coverage', passed: frontendCoverage });
  if (!frontendCoverage) allTestsPassed = false;

  // Build tests
  log('\n🏗️  Build Testing Phase', 'cyan');
  
  const backendBuild = runCommand('npm run build', backendDir, 'Backend build');
  results.push({ name: 'Backend Build', passed: backendBuild });
  if (!backendBuild) allTestsPassed = false;

  const frontendBuild = runCommand('npm run build', frontendDir, 'Frontend build');
  results.push({ name: 'Frontend Build', passed: frontendBuild });
  if (!frontendBuild) allTestsPassed = false;

  // Summary
  log('\n📋 Test Results Summary:', 'magenta');
  results.forEach(result => {
    const status = result.passed ? '✅' : '❌';
    const color = result.passed ? 'green' : 'red';
    log(`  ${status} ${result.name}`, color);
  });

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  
  log(`\n📊 Overall: ${passedCount}/${totalCount} checks passed`, allTestsPassed ? 'green' : 'red');
  
  if (allTestsPassed) {
    log('\n🎉 All tests passed! Ready for deployment.', 'green');
    process.exit(0);
  } else {
    log('\n💥 Some tests failed. Please fix the issues before proceeding.', 'red');
    process.exit(1);
  }
}

main().catch(error => {
  log(`💥 Test runner failed: ${error.message}`, 'red');
  process.exit(1);
});