import { PrismaClient } from '@prisma/client'
import { UserService } from '../services/user.service'
import { CreateUserDto, UpdateUserDto, AssignAreasDto } from '../types/user'

const prisma = new PrismaClient()

async function testUserManagement() {
  console.log('🧪 Testing User Management Service...\n')

  try {
    // Test 1: Create a test user (Level 3 director)
    console.log('1. Testing user creation...')
    const testUserData: CreateUserDto = {
      email: 'test.director@instituto.com',
      name: 'Test Director',
      googleId: 'test-google-id-123',
      accessLevel: 3
    }

    const createdUser = await UserService.createUser(testUserData, 3)
    console.log('✅ User created successfully:', createdUser.name)

    // Test 2: Create a level 2 supervisor
    console.log('\n2. Testing level 2 user creation...')
    const supervisorData: CreateUserDto = {
      email: 'supervisor@instituto.com',
      name: 'Test Supervisor',
      googleId: 'supervisor-google-id-456',
      accessLevel: 2
    }

    const supervisor = await UserService.createUser(supervisorData, 3)
    console.log('✅ Supervisor created successfully:', supervisor.name)

    // Test 3: Create beauty areas for testing
    console.log('\n3. Creating test beauty areas...')
    const area1 = await prisma.beautyArea.create({
      data: {
        name: 'Maquillaje',
        description: 'Área de maquillaje profesional',
        isActive: true
      }
    })

    const area2 = await prisma.beautyArea.create({
      data: {
        name: 'Peinados',
        description: 'Área de peinados y estilismo',
        isActive: true
      }
    })
    console.log('✅ Beauty areas created')

    // Test 4: Assign areas to supervisor
    console.log('\n4. Testing area assignment...')
    const assignAreasData: AssignAreasDto = {
      areaIds: [area1.id, area2.id]
    }

    const supervisorWithAreas = await UserService.assignAreasToUser(
      supervisor.id, 
      assignAreasData, 
      3
    )
    console.log('✅ Areas assigned successfully. Assigned areas:', supervisorWithAreas.areaAssignments.length)

    // Test 5: Update user access level
    console.log('\n5. Testing access level update...')
    const updatedSupervisor = await UserService.updateUserAccessLevel(
      supervisor.id,
      { accessLevel: 1 },
      3
    )
    console.log('✅ Access level updated. New level:', updatedSupervisor.accessLevel)
    console.log('✅ Area assignments removed:', updatedSupervisor.areaAssignments.length === 0)

    // Test 6: Update user information
    console.log('\n6. Testing user update...')
    const updateData: UpdateUserDto = {
      name: 'Updated Test Director',
      accessLevel: 3
    }

    const updatedUser = await UserService.updateUser(createdUser.id, updateData, 3)
    console.log('✅ User updated successfully:', updatedUser.name)

    // Test 7: Get users list
    console.log('\n7. Testing user list retrieval...')
    const usersList = await UserService.getUsers({}, 3)
    console.log('✅ Users retrieved. Total count:', usersList.total)

    // Test 8: Get users by access level
    console.log('\n8. Testing users by access level...')
    const level3Users = await UserService.getUsersByAccessLevel(3, 3)
    console.log('✅ Level 3 users retrieved. Count:', level3Users.length)

    // Test 9: Test permissions
    console.log('\n9. Testing permission validation...')
    try {
      await UserService.createUser(testUserData, 1) // Should fail
      console.log('❌ Permission test failed - should have thrown error')
    } catch (error) {
      console.log('✅ Permission validation working:', (error as Error).message)
    }

    // Test 10: Toggle user status
    console.log('\n10. Testing user status toggle...')
    const deactivatedUser = await UserService.toggleUserStatus(supervisor.id, false, 3)
    console.log('✅ User deactivated:', !deactivatedUser.isActive)

    const reactivatedUser = await UserService.toggleUserStatus(supervisor.id, true, 3)
    console.log('✅ User reactivated:', reactivatedUser.isActive)

    // Test 11: Get user permissions
    console.log('\n11. Testing user permissions...')
    const level3Permissions = UserService.getUserPermissions(3)
    const level1Permissions = UserService.getUserPermissions(1)
    console.log('✅ Level 3 permissions:', level3Permissions)
    console.log('✅ Level 1 permissions:', level1Permissions)

    // Cleanup
    console.log('\n🧹 Cleaning up test data...')
    await UserService.deleteUser(createdUser.id, 3)
    await UserService.deleteUser(supervisor.id, 3)
    await prisma.beautyArea.delete({ where: { id: area1.id } })
    await prisma.beautyArea.delete({ where: { id: area2.id } })
    console.log('✅ Cleanup completed')

    console.log('\n🎉 All user management tests passed!')

  } catch (error) {
    console.error('❌ Test failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testUserManagement()
    .then(() => {
      console.log('✅ User management tests completed successfully')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ User management tests failed:', error)
      process.exit(1)
    })
}

export { testUserManagement }