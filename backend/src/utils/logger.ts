import winston from 'winston';
import path from 'path';
import fs from 'fs';

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define log colors
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

winston.addColors(logColors);

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels: logLevels,
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss:ms'
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    // File transport for errors
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // File transport for all logs
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize({ all: true }),
      winston.format.simple()
    )
  }));
}

// Custom logging methods
export const loggerUtils = {
  // Log authentication events
  logAuth: (event: string, userId?: string, details?: any) => {
    logger.info('AUTH_EVENT', {
      event,
      userId,
      details,
      timestamp: new Date().toISOString()
    });
  },

  // Log API requests
  logRequest: (method: string, url: string, userId?: string, statusCode?: number, responseTime?: number) => {
    logger.http('API_REQUEST', {
      method,
      url,
      userId,
      statusCode,
      responseTime,
      timestamp: new Date().toISOString()
    });
  },

  // Log database operations
  logDatabase: (operation: string, table: string, userId?: string, details?: any) => {
    logger.info('DB_OPERATION', {
      operation,
      table,
      userId,
      details,
      timestamp: new Date().toISOString()
    });
  },

  // Log security events
  logSecurity: (event: string, userId?: string, ip?: string, details?: any) => {
    logger.warn('SECURITY_EVENT', {
      event,
      userId,
      ip,
      details,
      timestamp: new Date().toISOString()
    });
  },

  // Log application errors
  logError: (error: Error, context?: string, userId?: string, details?: any) => {
    logger.error('APPLICATION_ERROR', {
      message: error.message,
      stack: error.stack,
      context,
      userId,
      details,
      timestamp: new Date().toISOString()
    });
  },

  // Log performance metrics
  logPerformance: (operation: string, duration: number, details?: any) => {
    logger.info('PERFORMANCE_METRIC', {
      operation,
      duration,
      details,
      timestamp: new Date().toISOString()
    });
  }
};

export default logger;