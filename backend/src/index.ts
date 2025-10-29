import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import session from 'express-session'
import cookieParser from 'cookie-parser'
import https from 'https'
import http from 'http'
import { initializeDatabase, closeDatabaseConnection } from './utils/database.utils'
import { authConfig } from './config/auth'
import passport from './config/passport'
import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import areaRoutes from './routes/area.routes'
import examRoutes from './routes/exam.routes'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware'
import { SSLManager, httpsRedirectMiddleware, securityHeadersMiddleware } from './config/ssl'
import { requestLoggingMiddleware, errorLoggingMiddleware } from './middleware/logging.middleware'
import { healthCheck, getMetrics, metricsCollectionMiddleware } from './utils/monitoring'
import logger from './utils/logger'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const HTTPS_PORT = process.env.HTTPS_PORT || 443

// SSL Configuration
const sslConfig = SSLManager.fromEnvironment()
const sslManager = new SSLManager(sslConfig)

// Security middleware (must be early)
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1) // Trust first proxy
  app.use(httpsRedirectMiddleware)
}
app.use(securityHeadersMiddleware)

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // We handle this in securityHeadersMiddleware
  hsts: process.env.NODE_ENV === 'production'
}))
// Configure CORS for Railway deployment
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173', // Vite dev server
  process.env.FRONTEND_URL,
  process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : null
].filter(Boolean)

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}))
app.use(morgan('combined', {
  stream: {
    write: (message: string) => logger.http(message.trim())
  }
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Monitoring and logging middleware
app.use(metricsCollectionMiddleware)
app.use(requestLoggingMiddleware)

// Session configuration
app.use(session({
  secret: authConfig.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}))

// Initialize Passport
app.use(passport.initialize())
app.use(passport.session())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/areas', areaRoutes)
app.use('/api/exams', examRoutes)

// Health check and monitoring endpoints
app.get('/api/health', healthCheck)
app.get('/api/metrics', getMetrics)

// Error handling middleware (must be last)
app.use(notFoundHandler)
app.use(errorLoggingMiddleware)
app.use(errorHandler)

// Initialize and start server
async function startServer() {
  try {
    // Initialize database connection
    await initializeDatabase()
    
    // Validate SSL configuration if enabled
    if (sslConfig.enabled && !sslManager.validateCertificates()) {
      throw new Error('SSL configuration validation failed')
    }
    
    // Railway handles HTTPS automatically, so we only need HTTP server
    const httpServer = http.createServer(app)
    const host = process.env.HOST || '0.0.0.0'
    
    httpServer.listen(PORT, host, () => {
      console.log(`🚀 Server running on ${host}:${PORT}`)
      console.log(`📊 Health check: http://${host}:${PORT}/api/health`)
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
      
      if (process.env.RAILWAY_PUBLIC_DOMAIN) {
        console.log(`🌐 Public URL: https://${process.env.RAILWAY_PUBLIC_DOMAIN}`)
      }
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Shutting down server...')
  await closeDatabaseConnection()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('\n🔄 Shutting down server...')
  await closeDatabaseConnection()
  process.exit(0)
})

// Start the server
startServer()