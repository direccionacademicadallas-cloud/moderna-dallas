import { Request, Response, NextFunction } from 'express'
import passport from 'passport'
import { AuthService } from '../services/auth.service'
import { AuthenticatedUser } from '../types/auth'

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser
    }
  }
}

/**
 * Middleware to authenticate JWT token
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate('jwt', { session: false }, (err: any, user: AuthenticatedUser) => {
    if (err) {
      return res.status(500).json({ 
        error: 'Authentication error',
        message: 'Internal server error during authentication'
      })
    }

    if (!user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      })
    }

    req.user = user
    next()
  })(req, res, next)
}

/**
 * Alias for backward compatibility
 */
export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate('jwt', { session: false }, (err: any, user: AuthenticatedUser) => {
    if (err) {
      return res.status(500).json({ 
        error: 'Authentication error',
        message: 'Internal server error during authentication'
      })
    }

    if (!user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      })
    }

    req.user = user
    next()
  })(req, res, next)
}

/**
 * Middleware to require specific access level
 */
export const requireAccessLevel = (minLevel: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required'
      })
    }

    if (!AuthService.hasRequiredAccessLevel(req.user.accessLevel, minLevel)) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: `Access level ${minLevel} or higher required`
      })
    }

    next()
  }
}

/**
 * Middleware to require area access (for level 2 users)
 */
export const requireAreaAccess = (areaIdParam: string = 'areaId') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required'
      })
    }

    const areaId = req.params[areaIdParam] || req.body[areaIdParam]
    if (!areaId) {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'Area ID is required'
      })
    }

    try {
      const hasAccess = await AuthService.hasAreaAccess(req.user.id, areaId)
      if (!hasAccess) {
        return res.status(403).json({ 
          error: 'Forbidden',
          message: 'Access to this area is not allowed'
        })
      }

      next()
    } catch (error) {
      console.error('Area access check error:', error)
      return res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Error checking area access'
      })
    }
  }
}

/**
 * Middleware to check if user owns the resource (for level 1 users)
 */
export const requireResourceOwnership = (userIdParam: string = 'createdBy') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required'
      })
    }

    // Level 3 users can access all resources
    if (req.user.accessLevel >= 3) {
      return next()
    }

    const resourceUserId = req.params[userIdParam] || req.body[userIdParam]
    if (!resourceUserId) {
      return res.status(400).json({ 
        error: 'Bad Request',
        message: 'Resource owner ID is required'
      })
    }

    if (req.user.id !== resourceUserId) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'You can only access your own resources'
      })
    }

    next()
  }
}

/**
 * Optional authentication middleware (doesn't fail if no token)
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next()
  }

  passport.authenticate('jwt', { session: false }, (err: any, user: AuthenticatedUser) => {
    if (!err && user) {
      req.user = user
    }
    next()
  })(req, res, next)
}