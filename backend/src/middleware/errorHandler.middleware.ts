import { Request, Response, NextFunction } from 'express'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library'

export interface ApiError extends Error {
  statusCode?: number
  code?: string
  details?: string[]
}

/**
 * Custom error class for API errors
 */
export class AppError extends Error implements ApiError {
  public statusCode: number
  public code: string
  public details?: string[]
  public isOperational: boolean

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: string[]
  ) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
    this.isOperational = true

    Error.captureStackTrace(this, this.constructor)
  }
}

/**
 * Create validation error
 */
export function createValidationError(message: string, details: string[]): AppError {
  return new AppError(message, 400, 'VALIDATION_ERROR', details)
}

/**
 * Create not found error
 */
export function createNotFoundError(resource: string): AppError {
  return new AppError(`${resource} no encontrado`, 404, 'NOT_FOUND')
}

/**
 * Create unauthorized error
 */
export function createUnauthorizedError(message: string = 'No autorizado'): AppError {
  return new AppError(message, 401, 'UNAUTHORIZED')
}

/**
 * Create forbidden error
 */
export function createForbiddenError(message: string = 'Acceso denegado'): AppError {
  return new AppError(message, 403, 'FORBIDDEN')
}

/**
 * Create conflict error
 */
export function createConflictError(message: string, details?: string[]): AppError {
  return new AppError(message, 409, 'CONFLICT', details)
}

/**
 * Handle Prisma errors
 */
function handlePrismaError(error: PrismaClientKnownRequestError): AppError {
  switch (error.code) {
    case 'P2002':
      // Unique constraint violation
      const field = error.meta?.target as string[] | undefined
      const fieldName = field?.[0] || 'campo'
      return new AppError(
        `Ya existe un registro con este ${fieldName}`,
        409,
        'DUPLICATE_ENTRY'
      )
    
    case 'P2025':
      // Record not found
      return new AppError(
        'El registro solicitado no fue encontrado',
        404,
        'NOT_FOUND'
      )
    
    case 'P2003':
      // Foreign key constraint violation
      return new AppError(
        'No se puede realizar la operación debido a referencias existentes',
        409,
        'FOREIGN_KEY_CONSTRAINT'
      )
    
    case 'P2014':
      // Required relation violation
      return new AppError(
        'La operación viola una relación requerida',
        400,
        'RELATION_VIOLATION'
      )
    
    default:
      return new AppError(
        'Error de base de datos',
        500,
        'DATABASE_ERROR'
      )
  }
}

/**
 * Global error handler middleware
 */
export function errorHandler(
  error: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  let appError: AppError

  // Handle different types of errors
  if (error instanceof AppError) {
    appError = error
  } else if (error instanceof PrismaClientKnownRequestError) {
    appError = handlePrismaError(error)
  } else if (error.name === 'ValidationError') {
    appError = new AppError(
      'Error de validación',
      400,
      'VALIDATION_ERROR',
      [error.message]
    )
  } else if (error.name === 'JsonWebTokenError') {
    appError = new AppError(
      'Token inválido',
      401,
      'INVALID_TOKEN'
    )
  } else if (error.name === 'TokenExpiredError') {
    appError = new AppError(
      'Token expirado',
      401,
      'TOKEN_EXPIRED'
    )
  } else {
    // Unknown error
    appError = new AppError(
      process.env.NODE_ENV === 'production' 
        ? 'Error interno del servidor' 
        : error.message,
      500,
      'INTERNAL_ERROR'
    )
  }

  // Log error for debugging
  if (appError.statusCode >= 500) {
    console.error('Server Error:', {
      message: appError.message,
      stack: appError.stack,
      url: req.url,
      method: req.method,
      body: req.body,
      user: req.user?.id
    })
  } else {
    console.warn('Client Error:', {
      message: appError.message,
      code: appError.code,
      url: req.url,
      method: req.method,
      user: req.user?.id
    })
  }

  // Send error response
  res.status(appError.statusCode).json({
    error: appError.code,
    message: appError.message,
    ...(appError.details && { details: appError.details }),
    ...(process.env.NODE_ENV === 'development' && { 
      stack: appError.stack 
    })
  })
}

/**
 * Handle 404 errors for undefined routes
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Ruta ${req.method} ${req.path} no encontrada`
  })
}

/**
 * Async error wrapper to catch async errors in route handlers
 */
export function asyncHandler<T extends Request, U extends Response>(
  fn: (req: T, res: U, next: NextFunction) => Promise<any>
) {
  return (req: T, res: U, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

/**
 * Validation error formatter
 */
export function formatValidationErrors(errors: any[]): string[] {
  return errors.map(error => {
    if (typeof error === 'string') {
      return error
    }
    
    if (error.message) {
      return error.message
    }
    
    if (error.msg) {
      return error.msg
    }
    
    return 'Error de validación'
  })
}