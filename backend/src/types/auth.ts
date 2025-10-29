import { User } from '@prisma/client'

export interface GoogleProfile {
  id: string
  emails: Array<{ value: string; verified: boolean }>
  name: {
    givenName: string
    familyName: string
  }
  displayName: string
}

export interface JwtPayload {
  userId: string
  email: string
  accessLevel: number
  iat?: number
  exp?: number
}

export interface AuthenticatedUser extends User {
  // Additional properties can be added here if needed
}

export interface LoginResponse {
  user: AuthenticatedUser
  token: string
}

declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
  }
}