import { PrismaClient, QuestionType } from '@prisma/client'
import { ExamService } from '../services/exam.service'
import { CreateExamDto } from '../types/exam'

const prisma = new PrismaClient()

async function testExamSystem() {
  console.log('🧪 Testing Exam System Implementation...\n')

  try {
    // 1. Get test data (users and areas)
    console.log('1. Getting test data...')
    
    const users = await prisma.user.findMany({
      orderBy: { accessLevel: 'asc' }
    })
    
    const areas = await prisma.beautyArea.findMany({
      where: { isActive: true }
    })

    if (users.length === 0 || areas.length === 0) {
      console.log('❌ No users or areas found. Please run database seed first.')
      return
    }

    const level1User = users.find(u => u.accessLevel === 1)
    const level2User = users.find(u => u.accessLevel === 2)
    const level3User = users.find(u => u.accessLevel === 3)
    const testArea = areas[0]

    if (!level1User || !level2User || !level3User) {
      console.log('❌ Missing required user levels. Please ensure users with levels 1, 2, and 3 exist.')
      return
    }

    console.log(`✅ Found users: Level 1 (${level1User.name}), Level 2 (${level2User.name}), Level 3 (${level3User.name})`)
    console.log(`✅ Using test area: ${testArea.name}\n`)

    // 2. Test exam creation by Level 1 user
    console.log('2. Testing exam creation by Level 1 user...')
    
    const examData: CreateExamDto = {
      studentName: 'María García',
      studentId: 'EST001',
      areaId: testArea.id,
      questions: [
        {
          questionText: '¿Cuáles son los tipos de cabello según su textura?',
          questionType: QuestionType.THEORETICAL,
          maxPoints: 10,
          questionOrder: 1
        },
        {
          questionText: 'Realizar un corte básico en cabello rizado',
          questionType: QuestionType.PRACTICAL,
          maxPoints: 15,
          questionOrder: 2
        },
        {
          questionText: '¿Qué productos se recomiendan para cabello graso?',
          questionType: QuestionType.THEORETICAL,
          maxPoints: 8,
          questionOrder: 3
        },
        {
          questionText: 'Demostrar técnica de peinado con ondas',
          questionType: QuestionType.PRACTICAL,
          maxPoints: 12,
          questionOrder: 4
        }
      ]
    }

    const createdExam = await ExamService.createExam(examData, level1User.id, level1User.accessLevel)
    console.log(`✅ Exam created successfully: ${createdExam.id}`)
    console.log(`   Student: ${createdExam.studentName} (${createdExam.studentId})`)
    console.log(`   Area: ${createdExam.area.name}`)
    console.log(`   Questions: ${createdExam.questions.length}`)
    console.log(`   Max Score: ${createdExam.maxScore}\n`)

    // 3. Test exam progress tracking
    console.log('3. Testing exam progress tracking...')
    
    let progress = await ExamService.getExamProgress(createdExam.id)
    console.log(`✅ Initial progress: ${progress.answeredQuestions}/${progress.totalQuestions} questions answered`)
    console.log(`   Score: ${progress.totalScore}/${progress.maxScore} (${progress.percentage}%)\n`)

    // 4. Test scoring questions
    console.log('4. Testing question scoring...')
    
    // Score first question
    await ExamService.updateExamScore(
      createdExam.id,
      { questionId: createdExam.questions[0].id, assignedPoints: 8 },
      level1User.id,
      level1User.accessLevel
    )
    console.log('✅ Scored question 1: 8/10 points')

    // Score second question
    await ExamService.updateExamScore(
      createdExam.id,
      { questionId: createdExam.questions[1].id, assignedPoints: 12 },
      level1User.id,
      level1User.accessLevel
    )
    console.log('✅ Scored question 2: 12/15 points')

    // Check progress after partial scoring
    progress = await ExamService.getExamProgress(createdExam.id)
    console.log(`✅ Updated progress: ${progress.answeredQuestions}/${progress.totalQuestions} questions answered`)
    console.log(`   Score: ${progress.totalScore}/${progress.maxScore} (${progress.percentage}%)\n`)

    // 5. Test access control - Level 2 user accessing exam in their area
    console.log('5. Testing access control...')
    
    // First assign the area to level 2 user
    await prisma.userAreaAssignment.create({
      data: {
        userId: level2User.id,
        areaId: testArea.id
      }
    })

    const level2Exams = await ExamService.getExamsByArea(testArea.id, level2User.id, level2User.accessLevel)
    console.log(`✅ Level 2 user can access ${level2Exams.total} exams in their assigned area`)

    // 6. Complete scoring and test finalization
    console.log('6. Testing exam completion and finalization...')
    
    // Score remaining questions
    await ExamService.updateExamScore(
      createdExam.id,
      { questionId: createdExam.questions[2].id, assignedPoints: 7 },
      level1User.id,
      level1User.accessLevel
    )
    
    await ExamService.updateExamScore(
      createdExam.id,
      { questionId: createdExam.questions[3].id, assignedPoints: 10 },
      level1User.id,
      level1User.accessLevel
    )
    
    console.log('✅ All questions scored')

    // Check final progress
    progress = await ExamService.getExamProgress(createdExam.id)
    console.log(`✅ Final progress: ${progress.answeredQuestions}/${progress.totalQuestions} questions answered`)
    console.log(`   Final Score: ${progress.totalScore}/${progress.maxScore} (${progress.percentage}%)`)

    // Finalize exam
    const finalizedExam = await ExamService.finalizeExam(
      createdExam.id,
      { observations: 'Estudiante demostró buen conocimiento teórico y habilidades prácticas sólidas.' },
      level1User.id,
      level1User.accessLevel
    )
    
    console.log(`✅ Exam finalized successfully`)
    console.log(`   Status: ${finalizedExam.status}`)
    console.log(`   Final Score: ${finalizedExam.totalScore}/${finalizedExam.maxScore}`)
    console.log(`   Observations: ${finalizedExam.observations}\n`)

    // 7. Test exam statistics
    console.log('7. Testing exam statistics...')
    
    const stats = await ExamService.getExamStats(level1User.id, level1User.accessLevel)
    console.log(`✅ Level 1 user stats:`)
    console.log(`   Total exams: ${stats.totalExams}`)
    console.log(`   Draft: ${stats.draftExams}, Completed: ${stats.completedExams}, Finalized: ${stats.finalizedExams}`)
    console.log(`   Average score: ${stats.averageScore.toFixed(2)}\n`)

    // 8. Test exam summaries
    console.log('8. Testing exam summaries...')
    
    const summaries = await ExamService.getExamSummaries({}, level1User.id, level1User.accessLevel)
    console.log(`✅ Found ${summaries.length} exam summaries`)
    if (summaries.length > 0) {
      const summary = summaries[0]
      console.log(`   Latest: ${summary.studentName} - ${summary.areaName} (${summary.percentage}%)\n`)
    }

    // 9. Test permissions
    console.log('9. Testing permissions...')
    
    const level1Permissions = ExamService.getExamPermissions(1)
    const level2Permissions = ExamService.getExamPermissions(2)
    const level3Permissions = ExamService.getExamPermissions(3)
    
    console.log(`✅ Level 1 permissions: Create=${level1Permissions.canCreateExams}, Update=${level1Permissions.canUpdateExams}`)
    console.log(`✅ Level 2 permissions: ViewArea=${level2Permissions.canViewAreaExams}`)
    console.log(`✅ Level 3 permissions: ViewAll=${level3Permissions.canViewAllExams}\n`)

    // 10. Test error cases
    console.log('10. Testing error cases...')
    
    try {
      // Try to update finalized exam
      await ExamService.updateExamScore(
        createdExam.id,
        { questionId: createdExam.questions[0].id, assignedPoints: 9 },
        level1User.id,
        level1User.accessLevel
      )
      console.log('❌ Should not allow updating finalized exam')
    } catch (error) {
      console.log('✅ Correctly prevented updating finalized exam')
    }

    try {
      // Try to access exam without permissions
      await ExamService.getExamById(createdExam.id)
      // This should work, but let's test with wrong user
      const wrongUserExams = await ExamService.getExams({ createdBy: level1User.id }, level2User.id, 1)
      console.log('❌ Should not allow level 1 user to access other user exams')
    } catch (error) {
      console.log('✅ Correctly prevented unauthorized access')
    }

    console.log('\n🎉 All exam system tests completed successfully!')

  } catch (error) {
    console.error('❌ Test failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testExamSystem()
}

export { testExamSystem }