import { Request, Response, NextFunction } from 'express';
import { loggerUtils } from '../utils/logger';

// Extend Request interface to include user and startTime
declare global {
  namespace Express {
    interface Request {
      user?: any;
      startTime?: number;
    }
  }
}

/**
 * Middleware to log API requests
 */
export const requestLoggingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  req.startTime = Date.now();
  
  // Log the request
  const originalSend = res.send;
  res.send = function(data) {
    const responseTime = Date.now() - (req.startTime || 0);
    
    loggerUtils.logRequest(
      req.method,
      req.originalUrl,
      req.user?.id,
      res.statusCode,
      responseTime
    );
    
    return originalSend.call(this, data);
  };
  
  next();
};

/**
 * Middleware to log authentication events
 */
export const authLoggingMiddleware = (event: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    loggerUtils.logAuth(event, req.user?.id, {
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
    next();
  };
};

/**
 * Middleware to log security events
 */
export const securityLoggingMiddleware = (event: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    loggerUtils.logSecurity(event, req.user?.id, req.ip, {
      userAgent: req.get('User-Agent'),
      url: req.originalUrl
    });
    next();
  };
};

/**
 * Middleware to log errors
 */
export const errorLoggingMiddleware = (error: Error, req: Request, res: Response, next: NextFunction) => {
  loggerUtils.logError(error, `${req.method} ${req.originalUrl}`, req.user?.id, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    body: req.body
  });
  
  next(error);
};