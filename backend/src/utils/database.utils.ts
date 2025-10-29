import { prisma } from '../config/database';

/**
 * Test database connection
 */
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

/**
 * Check if database is properly seeded
 */
export async function checkDatabaseSeed(): Promise<boolean> {
  try {
    const beautyAreasCount = await prisma.beautyArea.count();
    const expectedAreasCount = 8; // 8 predefined beauty areas
    
    if (beautyAreasCount >= expectedAreasCount) {
      console.log(`✅ Database properly seeded with ${beautyAreasCount} beauty areas`);
      return true;
    } else {
      console.log(`⚠️  Database needs seeding. Found ${beautyAreasCount} areas, expected ${expectedAreasCount}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Error checking database seed:', error);
    return false;
  }
}

/**
 * Initialize database (connect and check seed)
 */
export async function initializeDatabase(): Promise<void> {
  console.log('🔄 Initializing database...');
  
  const isConnected = await testDatabaseConnection();
  if (!isConnected) {
    throw new Error('Failed to connect to database');
  }

  const isSeeded = await checkDatabaseSeed();
  if (!isSeeded) {
    console.log('💡 Run "npm run db:seed" to seed the database with initial data');
  }

  console.log('✅ Database initialization complete');
}

/**
 * Graceful database shutdown
 */
export async function closeDatabaseConnection(): Promise<void> {
  try {
    await prisma.$disconnect();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
  }
}