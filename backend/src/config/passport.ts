import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt'
import { authConfig } from './auth'
import { AuthService } from '../services/auth.service'
import { GoogleProfile, JwtPayload } from '../types/auth'

// Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: authConfig.google.clientId,
      clientSecret: authConfig.google.clientSecret,
      callbackURL: authConfig.google.callbackUrl,
      scope: ['profile', 'email'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const googleProfile: GoogleProfile = {
          id: profile.id,
          emails: profile.emails || [],
          name: profile.name || { givenName: '', familyName: '' },
          displayName: profile.displayName || '',
        }

        const user = await AuthService.findOrCreateGoogleUser(googleProfile)
        return done(null, user)
      } catch (error) {
        console.error('Google OAuth error:', error)
        return done(error, null)
      }
    }
  )
)

// JWT Strategy
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: authConfig.jwt.secret,
    },
    async (payload: JwtPayload, done) => {
      try {
        const user = await AuthService.getUserById(payload.userId)
        if (user && user.isActive) {
          return done(null, user)
        }
        return done(null, false)
      } catch (error) {
        console.error('JWT verification error:', error)
        return done(error, false)
      }
    }
  )
)

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id)
})

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await AuthService.getUserById(id)
    done(null, user)
  } catch (error) {
    done(error, null)
  }
})

export default passport