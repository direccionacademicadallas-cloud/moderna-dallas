import { prisma } from '../config/database';
import { testDatabaseConnection, checkDatabaseSeed } from '../utils/database.utils';

async function validateDatabase() {
  console.log('🔍 Validating database setup...\n');

  try {
    // Test connection
    const isConnected = await testDatabaseConnection();
    if (!isConnected) {
      throw new Error('Database connection failed');
    }

    // Check if all tables exist
    console.log('📋 Checking database tables...');
    
    const tables = [
      { name: 'users', model: prisma.user },
      { name: 'beauty_areas', model: prisma.beautyArea },
      { name: 'user_area_assignments', model: prisma.userAreaAssignment },
      { name: 'exams', model: prisma.exam },
      { name: 'exam_questions', model: prisma.examQuestion }
    ];

    for (const table of tables) {
      try {
        await table.model.findFirst();
        console.log(`✅ Table '${table.name}' exists and accessible`);
      } catch (error) {
        console.log(`❌ Table '${table.name}' not accessible:`, error);
        throw new Error(`Table ${table.name} validation failed`);
      }
    }

    // Check seed data
    const isSeeded = await checkDatabaseSeed();
    
    // Get detailed counts
    const counts = {
      users: await prisma.user.count(),
      beautyAreas: await prisma.beautyArea.count(),
      userAreaAssignments: await prisma.userAreaAssignment.count(),
      exams: await prisma.exam.count(),
      examQuestions: await prisma.examQuestion.count()
    };

    console.log('\n📊 Database Statistics:');
    console.log(`   - Users: ${counts.users}`);
    console.log(`   - Beauty Areas: ${counts.beautyAreas}`);
    console.log(`   - User Area Assignments: ${counts.userAreaAssignments}`);
    console.log(`   - Exams: ${counts.exams}`);
    console.log(`   - Exam Questions: ${counts.examQuestions}`);

    // List beauty areas
    if (counts.beautyAreas > 0) {
      console.log('\n🎨 Beauty Areas:');
      const areas = await prisma.beautyArea.findMany({
        orderBy: { name: 'asc' }
      });
      areas.forEach((area, index) => {
        console.log(`   ${index + 1}. ${area.name}`);
      });
    }

    console.log('\n✅ Database validation completed successfully!');
    
    if (!isSeeded) {
      console.log('\n💡 Recommendation: Run "npm run db:seed" to populate initial data');
    }

  } catch (error) {
    console.error('\n❌ Database validation failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run validation if this script is executed directly
if (require.main === module) {
  validateDatabase();
}

export { validateDatabase };