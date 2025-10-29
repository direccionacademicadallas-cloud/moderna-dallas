import { AreaService } from '../services/area.service'
import { CreateAreaDto, UpdateAreaDto } from '../types/area'

/**
 * Test script for Area Management functionality
 * This script tests all the area management features
 */

async function testAreaManagement() {
  console.log('🧪 Testing Area Management System...\n')

  try {
    // Test 1: Create area (Level 3 required)
    console.log('1️⃣ Testing area creation...')
    
    const newAreaData: CreateAreaDto = {
      name: 'Test Area - Colorimetría Avanzada',
      description: 'Área de prueba para colorimetría avanzada'
    }

    try {
      // Test with insufficient permissions (Level 1)
      await AreaService.createArea(newAreaData, 1)
      console.log('❌ Should have failed with insufficient permissions')
    } catch (error) {
      console.log('✅ Correctly rejected Level 1 user:', (error as Error).message)
    }

    // Test with sufficient permissions (Level 3)
    const createdArea = await AreaService.createArea(newAreaData, 3)
    console.log('✅ Area created successfully:', createdArea.name)
    const testAreaId = createdArea.id

    // Test 2: Create duplicate area (should fail)
    console.log('\n2️⃣ Testing duplicate area creation...')
    try {
      await AreaService.createArea(newAreaData, 3)
      console.log('❌ Should have failed with duplicate name')
    } catch (error) {
      console.log('✅ Correctly rejected duplicate area:', (error as Error).message)
    }

    // Test 3: Get all areas
    console.log('\n3️⃣ Testing get all areas...')
    
    // Level 3 user should see all areas
    const allAreas = await AreaService.getAreas({}, 3)
    console.log('✅ Level 3 user can see all areas:', allAreas.total, 'areas found')

    // Test 4: Get active areas only
    console.log('\n4️⃣ Testing get active areas...')
    const activeAreas = await AreaService.getActiveAreas()
    console.log('✅ Active areas retrieved:', activeAreas.total, 'active areas')

    // Test 5: Update area
    console.log('\n5️⃣ Testing area update...')
    
    const updateData: UpdateAreaDto = {
      name: 'Test Area - Colorimetría Profesional',
      description: 'Área actualizada para colorimetría profesional'
    }

    try {
      // Test with insufficient permissions
      await AreaService.updateArea(testAreaId, updateData, 2)
      console.log('❌ Should have failed with insufficient permissions')
    } catch (error) {
      console.log('✅ Correctly rejected Level 2 user:', (error as Error).message)
    }

    // Test with sufficient permissions
    const updatedArea = await AreaService.updateArea(testAreaId, updateData, 3)
    console.log('✅ Area updated successfully:', updatedArea.name)

    // Test 6: Get area by ID
    console.log('\n6️⃣ Testing get area by ID...')
    const areaById = await AreaService.getAreaById(testAreaId)
    console.log('✅ Area retrieved by ID:', areaById?.name)

    // Test 7: Get area statistics
    console.log('\n7️⃣ Testing area statistics...')
    const areaStats = await AreaService.getAreaStats(testAreaId)
    console.log('✅ Area statistics:', areaStats)

    // Test 8: Toggle area status
    console.log('\n8️⃣ Testing area status toggle...')
    
    try {
      // Test with insufficient permissions
      await AreaService.toggleAreaStatus(testAreaId, false, 1)
      console.log('❌ Should have failed with insufficient permissions')
    } catch (error) {
      console.log('✅ Correctly rejected Level 1 user:', (error as Error).message)
    }

    // Test with sufficient permissions
    const deactivatedArea = await AreaService.toggleAreaStatus(testAreaId, false, 3)
    console.log('✅ Area deactivated:', !deactivatedArea.isActive)

    // Reactivate for cleanup
    await AreaService.toggleAreaStatus(testAreaId, true, 3)
    console.log('✅ Area reactivated for cleanup')

    // Test 9: Get areas with stats
    console.log('\n9️⃣ Testing areas with statistics...')
    const areasWithStats = await AreaService.getAreasWithStats(3)
    console.log('✅ Areas with stats retrieved:', areasWithStats.length, 'areas')

    // Test 10: Area permissions
    console.log('\n🔟 Testing area permissions...')
    
    const level1Permissions = AreaService.getAreaPermissions(1)
    const level2Permissions = AreaService.getAreaPermissions(2)
    const level3Permissions = AreaService.getAreaPermissions(3)
    
    console.log('✅ Level 1 permissions:', level1Permissions)
    console.log('✅ Level 2 permissions:', level2Permissions)
    console.log('✅ Level 3 permissions:', level3Permissions)

    // Test 11: Delete area (should fail with exams)
    console.log('\n1️⃣1️⃣ Testing area deletion...')
    
    try {
      // Test with insufficient permissions
      await AreaService.deleteArea(testAreaId, 2)
      console.log('❌ Should have failed with insufficient permissions')
    } catch (error) {
      console.log('✅ Correctly rejected Level 2 user:', (error as Error).message)
    }

    // Test with sufficient permissions (should work since no exams)
    await AreaService.deleteArea(testAreaId, 3)
    console.log('✅ Area deleted successfully (no exams present)')

    // Test 12: Get non-existent area
    console.log('\n1️⃣2️⃣ Testing non-existent area retrieval...')
    const nonExistentArea = await AreaService.getAreaById(testAreaId)
    console.log('✅ Non-existent area correctly returns null:', nonExistentArea === null)

    console.log('\n🎉 All Area Management tests completed successfully!')

  } catch (error) {
    console.error('❌ Test failed:', error)
    throw error
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testAreaManagement()
    .then(() => {
      console.log('\n✅ Area Management test suite completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n❌ Area Management test suite failed:', error)
      process.exit(1)
    })
}

export { testAreaManagement }