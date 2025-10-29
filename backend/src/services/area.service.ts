import { PrismaClient } from '@prisma/client'
import { 
  CreateAreaDto, 
  UpdateAreaDto, 
  AreaWithExams, 
  AreaListResponse, 
  AreaFilters,
  AreaPermissions,
  AreaWithStats,
  AreaStats
} from '../types/area'

const prisma = new PrismaClient()

export class AreaService {
  /**
   * Create a new beauty area
   * Requires access level 3 (Director)
   */
  static async createArea(areaData: CreateAreaDto, creatorAccessLevel: number): Promise<AreaWithExams> {
    // Validate permissions
    if (creatorAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can create areas.')
    }

    // Validate required fields
    if (!areaData.name || areaData.name.trim().length === 0) {
      throw new Error('Area name is required.')
    }

    // Check if area with same name already exists
    const existingArea = await prisma.beautyArea.findFirst({
      where: {
        name: {
          equals: areaData.name.trim(),
          mode: 'insensitive'
        }
      }
    })

    if (existingArea) {
      throw new Error('An area with this name already exists.')
    }

    const area = await prisma.beautyArea.create({
      data: {
        name: areaData.name.trim(),
        description: areaData.description?.trim() || null,
        isActive: true,
      },
      include: {
        exams: true,
      },
    })

    return area as AreaWithExams
  }

  /**
   * Update beauty area
   * Requires access level 3 (Director)
   */
  static async updateArea(
    areaId: string, 
    updateData: UpdateAreaDto, 
    updaterAccessLevel: number
  ): Promise<AreaWithExams> {
    // Validate permissions
    if (updaterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can update areas.')
    }

    // Check if area exists
    const existingArea = await prisma.beautyArea.findUnique({
      where: { id: areaId }
    })

    if (!existingArea) {
      throw new Error('Area not found.')
    }

    // Check for name conflicts if name is being updated
    if (updateData.name && updateData.name.trim() !== existingArea.name) {
      const nameConflict = await prisma.beautyArea.findFirst({
        where: {
          name: {
            equals: updateData.name.trim(),
            mode: 'insensitive'
          },
          id: { not: areaId }
        }
      })

      if (nameConflict) {
        throw new Error('An area with this name already exists.')
      }
    }

    // Prepare update data
    const dataToUpdate: any = {}
    if (updateData.name !== undefined) {
      dataToUpdate.name = updateData.name.trim()
    }
    if (updateData.description !== undefined) {
      dataToUpdate.description = updateData.description?.trim() || null
    }
    if (updateData.isActive !== undefined) {
      dataToUpdate.isActive = updateData.isActive
    }

    const updatedArea = await prisma.beautyArea.update({
      where: { id: areaId },
      data: dataToUpdate,
      include: {
        exams: true,
      },
    })

    return updatedArea as AreaWithExams
  }

  /**
   * Delete beauty area
   * Requires access level 3 (Director)
   * Cannot delete areas with active exams
   */
  static async deleteArea(areaId: string, deleterAccessLevel: number): Promise<void> {
    // Validate permissions
    if (deleterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can delete areas.')
    }

    // Check if area exists
    const existingArea = await prisma.beautyArea.findUnique({
      where: { id: areaId },
      include: {
        exams: true,
        userAssignments: true
      }
    })

    if (!existingArea) {
      throw new Error('Area not found.')
    }

    // Check if area has exams
    if (existingArea.exams.length > 0) {
      throw new Error('Cannot delete area with existing exams. Please delete or reassign exams first.')
    }

    // Delete area (user assignments will be deleted automatically due to cascade)
    await prisma.beautyArea.delete({
      where: { id: areaId }
    })
  }

  /**
   * Get area by ID with exams
   */
  static async getAreaById(areaId: string): Promise<AreaWithExams | null> {
    const area = await prisma.beautyArea.findUnique({
      where: { id: areaId },
      include: {
        exams: true,
      },
    })

    return area as AreaWithExams | null
  }

  /**
   * Get all areas with optional filtering
   * Access control based on user level and area assignments
   */
  static async getAreas(
    filters: AreaFilters = {}, 
    requesterAccessLevel: number,
    requesterId?: string
  ): Promise<AreaListResponse> {
    let whereClause: any = {}

    // Apply filters
    if (filters.isActive !== undefined) {
      whereClause.isActive = filters.isActive
    }

    if (filters.search) {
      whereClause.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } }
      ]
    }

    // Access control based on user level
    if (requesterAccessLevel === 1) {
      // Level 1 users can only see areas where they have created exams
      if (!requesterId) {
        throw new Error('User ID required for level 1 access.')
      }

      const userExamAreas = await prisma.exam.findMany({
        where: { createdBy: requesterId },
        select: { areaId: true },
        distinct: ['areaId']
      })

      const areaIds = userExamAreas.map(exam => exam.areaId)
      whereClause.id = { in: areaIds }
    } else if (requesterAccessLevel === 2) {
      // Level 2 users can only see their assigned areas
      if (!requesterId) {
        throw new Error('User ID required for level 2 access.')
      }

      const userAreaAssignments = await prisma.userAreaAssignment.findMany({
        where: { userId: requesterId },
        select: { areaId: true }
      })

      const areaIds = userAreaAssignments.map(assignment => assignment.areaId)
      whereClause.id = { in: areaIds }
    }
    // Level 3 users can see all areas (no additional restrictions)

    const areas = await prisma.beautyArea.findMany({
      where: whereClause,
      orderBy: { name: 'asc' }
    })

    return {
      areas,
      total: areas.length
    }
  }

  /**
   * Get areas by user based on access level
   */
  static async getAreasByUser(
    userId: string, 
    requesterAccessLevel: number,
    requesterId?: string
  ): Promise<AreaListResponse> {
    // Validate permissions - users can only get their own areas unless they're level 3
    if (requesterAccessLevel < 3 && userId !== requesterId) {
      throw new Error('Insufficient permissions. Users can only access their own areas.')
    }

    // Get user to check their access level
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      throw new Error('User not found.')
    }

    let areas: any[] = []

    if (user.accessLevel === 1) {
      // Level 1: Areas where they have created exams
      const userExams = await prisma.exam.findMany({
        where: { createdBy: userId },
        include: { area: true },
        distinct: ['areaId']
      })
      areas = userExams.map(exam => exam.area)
    } else if (user.accessLevel === 2) {
      // Level 2: Assigned areas
      const userAssignments = await prisma.userAreaAssignment.findMany({
        where: { userId },
        include: { area: true }
      })
      areas = userAssignments.map(assignment => assignment.area)
    } else if (user.accessLevel === 3) {
      // Level 3: All areas
      areas = await prisma.beautyArea.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' }
      })
    }

    return {
      areas,
      total: areas.length
    }
  }

  /**
   * Get active areas only
   */
  static async getActiveAreas(): Promise<AreaListResponse> {
    const areas = await prisma.beautyArea.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })

    return {
      areas,
      total: areas.length
    }
  }

  /**
   * Get area statistics
   */
  static async getAreaStats(areaId: string): Promise<AreaStats> {
    const stats = await prisma.exam.groupBy({
      by: ['status'],
      where: { areaId },
      _count: { status: true }
    })

    const result: AreaStats = {
      totalExams: 0,
      completedExams: 0,
      draftExams: 0,
      finalizedExams: 0
    }

    stats.forEach(stat => {
      result.totalExams += stat._count.status
      switch (stat.status) {
        case 'COMPLETED':
          result.completedExams = stat._count.status
          break
        case 'DRAFT':
          result.draftExams = stat._count.status
          break
        case 'FINALIZED':
          result.finalizedExams = stat._count.status
          break
      }
    })

    return result
  }

  /**
   * Get areas with statistics
   */
  static async getAreasWithStats(
    requesterAccessLevel: number,
    requesterId?: string
  ): Promise<AreaWithStats[]> {
    const areasResponse = await this.getAreas({}, requesterAccessLevel, requesterId)
    
    const areasWithStats: AreaWithStats[] = []
    
    for (const area of areasResponse.areas) {
      const stats = await this.getAreaStats(area.id)
      areasWithStats.push({
        ...area,
        stats
      })
    }

    return areasWithStats
  }

  /**
   * Get area permissions based on access level
   */
  static getAreaPermissions(accessLevel: number): AreaPermissions {
    return {
      canCreateAreas: accessLevel >= 3,
      canUpdateAreas: accessLevel >= 3,
      canDeleteAreas: accessLevel >= 3,
      canViewAllAreas: accessLevel >= 2
    }
  }

  /**
   * Toggle area active status
   * Requires access level 3 (Director)
   */
  static async toggleAreaStatus(
    areaId: string, 
    isActive: boolean, 
    updaterAccessLevel: number
  ): Promise<AreaWithExams> {
    // Validate permissions
    if (updaterAccessLevel < 3) {
      throw new Error('Insufficient permissions. Only directors can change area status.')
    }

    // Check if area exists
    const existingArea = await prisma.beautyArea.findUnique({
      where: { id: areaId }
    })

    if (!existingArea) {
      throw new Error('Area not found.')
    }

    // If deactivating, check for active exams
    if (!isActive) {
      const activeExams = await prisma.exam.count({
        where: {
          areaId,
          status: { in: ['DRAFT', 'COMPLETED'] }
        }
      })

      if (activeExams > 0) {
        throw new Error('Cannot deactivate area with active exams. Please finalize or delete exams first.')
      }
    }

    const updatedArea = await prisma.beautyArea.update({
      where: { id: areaId },
      data: { isActive },
      include: {
        exams: true,
      },
    })

    return updatedArea as AreaWithExams
  }
}