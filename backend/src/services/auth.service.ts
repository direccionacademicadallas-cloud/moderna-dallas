import jwt from 'jsonwebtoken'
import { PrismaClient, User } from '@prisma/client'
import { authConfig } from '../config/auth'
import { GoogleProfile, JwtPayload, AuthenticatedUser } from '../types/auth'

const prisma = new PrismaClient()

export class AuthService {
  /**
   * Generate JWT token for authenticated user
   */
  static generateToken(user: User): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      accessLevel: user.accessLevel,
    }

    return jwt.sign(payload, authConfig.jwt.secret, {
      expiresIn: authConfig.jwt.expiresIn,
    })
  }

  /**
   * Verify and decode JWT token
   */
  static verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, authConfig.jwt.secret) as JwtPayload
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  }

  /**
   * Find or create user from Google OAuth profile
   */
  static async findOrCreateGoogleUser(profile: GoogleProfile): Promise<AuthenticatedUser> {
    const email = profile.emails[0]?.value
    if (!email) {
      throw new Error('No email found in Google profile')
    }

    // Try to find existing user by Google ID first
    let user = await prisma.user.findUnique({
      where: { googleId: profile.id },
    })

    if (user) {
      // Update user info if found
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: profile.displayName,
          email: email,
        },
      })
    } else {
      // Check if user exists with same email but different Google ID
      const existingUser = await prisma.user.findUnique({
        where: { email },
      })

      if (existingUser) {
        // Update existing user with Google ID
        user = await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            googleId: profile.id,
            name: profile.displayName,
          },
        })
      } else {
        // Create new user with default access level 1 (Professor evaluador)
        user = await prisma.user.create({
          data: {
            email,
            name: profile.displayName,
            googleId: profile.id,
            accessLevel: 1, // Default to level 1 (Professor evaluador)
            isActive: true,
          },
        })
      }
    }

    if (!user.isActive) {
      throw new Error('User account is deactivated')
    }

    return user as AuthenticatedUser
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string): Promise<AuthenticatedUser | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        areaAssignments: {
          include: {
            area: true,
          },
        },
      },
    })

    return user as AuthenticatedUser | null
  }

  /**
   * Validate user session
   */
  static async validateSession(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isActive: true },
    })

    return user?.isActive || false
  }

  /**
   * Check if user has required access level
   */
  static hasRequiredAccessLevel(userLevel: number, requiredLevel: number): boolean {
    return userLevel >= requiredLevel
  }

  /**
   * Check if user has access to specific area (for level 2 users)
   */
  static async hasAreaAccess(userId: string, areaId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        areaAssignments: true,
      },
    })

    if (!user) return false

    // Level 3 users have access to all areas
    if (user.accessLevel >= 3) return true

    // Level 2 users only have access to assigned areas
    if (user.accessLevel === 2) {
      return user.areaAssignments.some(assignment => assignment.areaId === areaId)
    }

    // Level 1 users don't have area-based access restrictions for viewing
    return false
  }
}