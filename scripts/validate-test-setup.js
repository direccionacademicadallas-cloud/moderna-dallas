#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  const exists = fs.existsSync(filePath);
  const status = exists ? '✅' : '❌';
  const color = exists ? 'green' : 'red';
  log(`  ${status} ${description}`, color);
  return exists;
}

function checkPackageScript(packagePath, scriptName, description) {
  try {
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    const hasScript = packageJson.scripts && packageJson.scripts[scriptName];
    const status = hasScript ? '✅' : '❌';
    const color = hasScript ? 'green' : 'red';
    log(`  ${status} ${description}`, color);
    return hasScript;
  } catch (error) {
    log(`  ❌ ${description} (package.json not found)`, 'red');
    return false;
  }
}

function validateTestSetup() {
  log('🔍 Validating Test Setup for Instituto de Belleza', 'cyan');
  
  const rootDir = path.resolve(__dirname, '..');
  let allValid = true;

  // Backend Test Validation
  log('\n🔧 Backend Test Configuration:', 'blue');
  
  const backendChecks = [
    [path.join(rootDir, 'backend', 'jest.config.js'), 'Jest configuration'],
    [path.join(rootDir, 'backend', 'src', '__tests__', 'setup.ts'), 'Test setup file'],
    [path.join(rootDir, 'backend', 'src', '__tests__', 'services', 'auth.service.test.ts'), 'Auth service tests'],
    [path.join(rootDir, 'backend', 'src', '__tests__', 'services', 'user.service.test.ts'), 'User service tests'],
    [path.join(rootDir, 'backend', 'src', '__tests__', 'services', 'exam.service.test.ts'), 'Exam service tests'],
    [path.join(rootDir, 'backend', 'src', '__tests__', 'integration', 'auth.integration.test.ts'), 'Auth integration tests'],
    [path.join(rootDir, 'backend', 'src', '__tests__', 'integration', 'exam.integration.test.ts'), 'Exam integration tests']
  ];

  backendChecks.forEach(([filePath, description]) => {
    if (!checkFile(filePath, description)) allValid = false;
  });

  const backendScriptChecks = [
    ['test', 'Test script'],
    ['test:coverage', 'Coverage script'],
    ['test:watch', 'Watch script'],
    ['test:integration', 'Integration test script']
  ];

  backendScriptChecks.forEach(([script, description]) => {
    if (!checkPackageScript(path.join(rootDir, 'backend', 'package.json'), script, description)) {
      allValid = false;
    }
  });

  // Frontend Test Validation
  log('\n🎨 Frontend Test Configuration:', 'blue');
  
  const frontendChecks = [
    [path.join(rootDir, 'frontend', 'src', 'tests', 'setup.ts'), 'Test setup file'],
    [path.join(rootDir, 'frontend', 'src', 'tests', 'components', 'ExamForm.test.tsx'), 'ExamForm component tests'],
    [path.join(rootDir, 'frontend', 'src', 'tests', 'hooks', 'useAuth.test.ts'), 'useAuth hook tests'],
    [path.join(rootDir, 'frontend', 'src', 'tests', 'utils', 'permissions.test.ts'), 'Permissions utility tests'],
    [path.join(rootDir, 'frontend', 'src', 'tests', 'e2e', 'exam-creation-flow.test.tsx'), 'E2E exam creation tests']
  ];

  frontendChecks.forEach(([filePath, description]) => {
    if (!checkFile(filePath, description)) allValid = false;
  });

  const frontendScriptChecks = [
    ['test', 'Test script'],
    ['test:coverage', 'Coverage script'],
    ['test:watch', 'Watch script'],
    ['test:ui', 'UI test script']
  ];

  frontendScriptChecks.forEach(([script, description]) => {
    if (!checkPackageScript(path.join(rootDir, 'frontend', 'package.json'), script, description)) {
      allValid = false;
    }
  });

  // Check Vite config for test configuration
  const viteConfigPath = path.join(rootDir, 'frontend', 'vite.config.ts');
  if (fs.existsSync(viteConfigPath)) {
    const viteConfig = fs.readFileSync(viteConfigPath, 'utf8');
    const hasTestConfig = viteConfig.includes('test:') && viteConfig.includes('vitest');
    const status = hasTestConfig ? '✅' : '❌';
    const color = hasTestConfig ? 'green' : 'red';
    log(`  ${status} Vite test configuration`, color);
    if (!hasTestConfig) allValid = false;
  }

  // Quality Gates Validation
  log('\n📊 Quality Gates Configuration:', 'blue');
  
  const qualityChecks = [
    [path.join(rootDir, 'backend', 'sonar-project.properties'), 'Backend SonarQube config'],
    [path.join(rootDir, 'frontend', 'sonar-project.properties'), 'Frontend SonarQube config'],
    [path.join(rootDir, 'backend', '.github', 'workflows', 'test.yml'), 'Backend CI workflow'],
    [path.join(rootDir, 'frontend', '.github', 'workflows', 'test.yml'), 'Frontend CI workflow'],
    [path.join(rootDir, 'scripts', 'run-all-tests.js'), 'Comprehensive test runner']
  ];

  qualityChecks.forEach(([filePath, description]) => {
    if (!checkFile(filePath, description)) allValid = false;
  });

  // Root Package Scripts
  log('\n📦 Root Package Scripts:', 'blue');
  
  const rootScriptChecks = [
    ['test', 'Root test script'],
    ['test:backend', 'Backend test script'],
    ['test:frontend', 'Frontend test script'],
    ['test:coverage', 'Coverage script'],
    ['test:coverage:backend', 'Backend coverage script'],
    ['test:coverage:frontend', 'Frontend coverage script']
  ];

  rootScriptChecks.forEach(([script, description]) => {
    if (!checkPackageScript(path.join(rootDir, 'package.json'), script, description)) {
      allValid = false;
    }
  });

  // Test Dependencies Validation
  log('\n📚 Test Dependencies:', 'blue');
  
  try {
    const backendPackage = JSON.parse(fs.readFileSync(path.join(rootDir, 'backend', 'package.json'), 'utf8'));
    const backendTestDeps = ['jest', '@types/jest', 'ts-jest', 'supertest', '@types/supertest'];
    
    backendTestDeps.forEach(dep => {
      const hasDepDev = backendPackage.devDependencies && backendPackage.devDependencies[dep];
      const hasDep = backendPackage.dependencies && backendPackage.dependencies[dep];
      const exists = hasDepDev || hasDep;
      const status = exists ? '✅' : '❌';
      const color = exists ? 'green' : 'red';
      log(`  ${status} Backend: ${dep}`, color);
      if (!exists) allValid = false;
    });
  } catch (error) {
    log('  ❌ Backend package.json not found', 'red');
    allValid = false;
  }

  try {
    const frontendPackage = JSON.parse(fs.readFileSync(path.join(rootDir, 'frontend', 'package.json'), 'utf8'));
    const frontendTestDeps = ['vitest', '@testing-library/react', '@testing-library/jest-dom', '@testing-library/user-event', 'jsdom'];
    
    frontendTestDeps.forEach(dep => {
      const hasDepDev = frontendPackage.devDependencies && frontendPackage.devDependencies[dep];
      const hasDep = frontendPackage.dependencies && frontendPackage.dependencies[dep];
      const exists = hasDepDev || hasDep;
      const status = exists ? '✅' : '❌';
      const color = exists ? 'green' : 'red';
      log(`  ${status} Frontend: ${dep}`, color);
      if (!exists) allValid = false;
    });
  } catch (error) {
    log('  ❌ Frontend package.json not found', 'red');
    allValid = false;
  }

  // Summary
  log('\n📋 Validation Summary:', 'cyan');
  
  if (allValid) {
    log('🎉 All test configurations are properly set up!', 'green');
    log('\nNext steps:', 'blue');
    log('1. Install dependencies: npm run install:all', 'yellow');
    log('2. Run tests: npm test', 'yellow');
    log('3. Check coverage: npm run test:coverage', 'yellow');
  } else {
    log('💥 Some test configurations are missing or incomplete.', 'red');
    log('Please review the items marked with ❌ above.', 'yellow');
  }

  return allValid;
}

if (require.main === module) {
  const isValid = validateTestSetup();
  process.exit(isValid ? 0 : 1);
}

module.exports = { validateTestSetup };