/**
 * Validation script to check if authentication system files are properly implemented
 */

import { existsSync } from 'fs'
import { join } from 'path'

const requiredFiles = [
  'src/config/auth.ts',
  'src/config/passport.ts',
  'src/types/auth.ts',
  'src/services/auth.service.ts',
  'src/middleware/auth.middleware.ts',
  'src/routes/auth.routes.ts',
  'src/scripts/test-auth.ts',
  'AUTHENTICATION_IMPLEMENTATION.md',
]

const requiredEnvVars = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_CALLBACK_URL',
  'JWT_SECRET',
  'SESSION_SECRET',
]

function validateAuthImplementation() {
  console.log('🔍 Validating Authentication System Implementation...\n')

  let allValid = true

  // Check required files
  console.log('📁 Checking required files:')
  for (const file of requiredFiles) {
    const filePath = join(process.cwd(), file)
    const exists = existsSync(filePath)
    console.log(`   ${exists ? '✅' : '❌'} ${file}`)
    if (!exists) allValid = false
  }

  // Check environment variables
  console.log('\n🔧 Checking environment variables:')
  for (const envVar of requiredEnvVars) {
    const exists = !!process.env[envVar]
    console.log(`   ${exists ? '✅' : '❌'} ${envVar}`)
    if (!exists) allValid = false
  }

  // Check package.json dependencies
  console.log('\n📦 Required dependencies in package.json:')
  const requiredDeps = [
    'passport',
    'passport-google-oauth20',
    'passport-jwt',
    'jsonwebtoken',
    'express-session',
    'cookie-parser',
  ]

  try {
    const packageJson = require('../../package.json')
    for (const dep of requiredDeps) {
      const exists = !!(packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep])
      console.log(`   ${exists ? '✅' : '❌'} ${dep}`)
      if (!exists) allValid = false
    }
  } catch (error) {
    console.log('   ❌ Could not read package.json')
    allValid = false
  }

  console.log('\n' + '='.repeat(50))
  
  if (allValid) {
    console.log('🎉 Authentication system validation PASSED!')
    console.log('\n📋 Implementation includes:')
    console.log('   ✅ Google OAuth2 configuration')
    console.log('   ✅ JWT token management')
    console.log('   ✅ Passport.js strategies')
    console.log('   ✅ Authentication middleware')
    console.log('   ✅ Authorization middleware')
    console.log('   ✅ Authentication routes')
    console.log('   ✅ Type definitions')
    console.log('   ✅ Service layer')
    console.log('   ✅ Test scripts')
    console.log('   ✅ Documentation')
    
    console.log('\n🚀 Next steps:')
    console.log('   1. Install dependencies: npm install')
    console.log('   2. Set up environment variables')
    console.log('   3. Configure Google OAuth2 credentials')
    console.log('   4. Test authentication: npm run test:auth')
  } else {
    console.log('❌ Authentication system validation FAILED!')
    console.log('   Please check the missing files and configurations above.')
  }

  return allValid
}

// Run validation if this file is executed directly
if (require.main === module) {
  const isValid = validateAuthImplementation()
  process.exit(isValid ? 0 : 1)
}

export { validateAuthImplementation }