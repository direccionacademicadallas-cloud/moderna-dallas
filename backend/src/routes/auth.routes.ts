import { Router, Request, Response } from 'express'
import passport from '../config/passport'
import { AuthService } from '../services/auth.service'
import { authenticateJWT } from '../middleware/auth.middleware'
import { LoginResponse } from '../types/auth'

const router = Router()

/**
 * GET /api/auth/google
 * Initiate Google OAuth authentication
 */
router.get('/google', 
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    session: false 
  })
)

/**
 * GET /api/auth/google/callback
 * Handle Google OAuth callback
 */
router.get('/google/callback',
  passport.authenticate('google', { 
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=auth_failed`
  }),
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=no_user`)
      }

      // Generate JWT token
      const token = AuthService.generateToken(req.user)

      // Redirect to frontend with token
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
      res.redirect(`${frontendUrl}/auth/callback?token=${token}`)
    } catch (error) {
      console.error('OAuth callback error:', error)
      res.redirect(`${process.env.FRONTEND_URL}/login?error=callback_failed`)
    }
  }
)

/**
 * POST /api/auth/verify
 * Verify JWT token and return user info
 */
router.post('/verify', authenticateJWT, (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Invalid token'
    })
  }

  const response: LoginResponse = {
    user: req.user,
    token: req.headers.authorization?.replace('Bearer ', '') || ''
  }

  res.json(response)
})

/**
 * GET /api/auth/me
 * Get current user information
 */
router.get('/me', authenticateJWT, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required'
      })
    }

    // Get fresh user data with area assignments
    const user = await AuthService.getUserById(req.user.id)
    if (!user) {
      return res.status(404).json({ 
        error: 'Not Found',
        message: 'User not found'
      })
    }

    res.json({ user })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error retrieving user information'
    })
  }
})

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', authenticateJWT, (req: Request, res: Response) => {
  // Since we're using JWT, logout is handled client-side by removing the token
  // This endpoint exists for consistency and potential future server-side logout logic
  res.json({ 
    message: 'Logged out successfully',
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /api/auth/status
 * Check authentication status
 */
router.get('/status', authenticateJWT, (req: Request, res: Response) => {
  res.json({
    authenticated: !!req.user,
    user: req.user ? {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      accessLevel: req.user.accessLevel
    } : null
  })
})

export default router