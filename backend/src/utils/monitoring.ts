import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { loggerUtils } from './logger';

const prisma = new PrismaClient();

export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: {
    database: {
      status: 'up' | 'down';
      responseTime?: number;
      error?: string;
    };
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
    uptime: number;
  };
}

export interface MetricsData {
  timestamp: string;
  requests: {
    total: number;
    byMethod: Record<string, number>;
    byStatus: Record<string, number>;
  };
  performance: {
    averageResponseTime: number;
    slowestEndpoints: Array<{
      endpoint: string;
      averageTime: number;
    }>;
  };
  errors: {
    total: number;
    byType: Record<string, number>;
  };
  users: {
    activeUsers: number;
    totalUsers: number;
  };
}

// In-memory metrics storage (in production, use Redis or similar)
let metricsStore: {
  requests: Array<{ method: string; status: number; responseTime: number; timestamp: number }>;
  errors: Array<{ type: string; timestamp: number }>;
} = {
  requests: [],
  errors: []
};

/**
 * Health check endpoint handler
 */
export const healthCheck = async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now();
  
  try {
    // Check database connection
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbResponseTime = Date.now() - dbStart;

    // Get memory usage
    const memUsage = process.memoryUsage();
    const memoryPercentage = (memUsage.heapUsed / memUsage.heapTotal) * 100;

    const result: HealthCheckResult = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: {
          status: 'up',
          responseTime: dbResponseTime
        },
        memory: {
          used: Math.round(memUsage.heapUsed / 1024 / 1024), // MB
          total: Math.round(memUsage.heapTotal / 1024 / 1024), // MB
          percentage: Math.round(memoryPercentage)
        },
        uptime: Math.round(process.uptime())
      }
    };

    res.status(200).json(result);
    
    // Log performance metric
    loggerUtils.logPerformance('health_check', Date.now() - startTime);
    
  } catch (error) {
    const result: HealthCheckResult = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: {
          status: 'down',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        memory: {
          used: 0,
          total: 0,
          percentage: 0
        },
        uptime: Math.round(process.uptime())
      }
    };

    res.status(503).json(result);
    loggerUtils.logError(error instanceof Error ? error : new Error('Health check failed'), 'health_check');
  }
};

/**
 * Metrics endpoint handler
 */
export const getMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    // Filter recent requests (last hour)
    const recentRequests = metricsStore.requests.filter(r => r.timestamp > oneHourAgo);
    const recentErrors = metricsStore.errors.filter(e => e.timestamp > oneHourAgo);

    // Calculate request metrics
    const requestsByMethod = recentRequests.reduce((acc, req) => {
      acc[req.method] = (acc[req.method] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const requestsByStatus = recentRequests.reduce((acc, req) => {
      const statusGroup = `${Math.floor(req.status / 100)}xx`;
      acc[statusGroup] = (acc[statusGroup] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const averageResponseTime = recentRequests.length > 0
      ? recentRequests.reduce((sum, req) => sum + req.responseTime, 0) / recentRequests.length
      : 0;

    // Calculate error metrics
    const errorsByType = recentErrors.reduce((acc, error) => {
      acc[error.type] = (acc[error.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Get user metrics from database
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: {
        updatedAt: {
          gte: new Date(oneHourAgo)
        }
      }
    });

    const metrics: MetricsData = {
      timestamp: new Date().toISOString(),
      requests: {
        total: recentRequests.length,
        byMethod: requestsByMethod,
        byStatus: requestsByStatus
      },
      performance: {
        averageResponseTime: Math.round(averageResponseTime),
        slowestEndpoints: [] // Could be implemented with more detailed tracking
      },
      errors: {
        total: recentErrors.length,
        byType: errorsByType
      },
      users: {
        activeUsers,
        totalUsers
      }
    };

    res.json(metrics);
    
  } catch (error) {
    loggerUtils.logError(error instanceof Error ? error : new Error('Metrics collection failed'), 'metrics');
    res.status(500).json({ error: 'Failed to collect metrics' });
  }
};

/**
 * Record request metrics
 */
export const recordRequestMetric = (method: string, status: number, responseTime: number): void => {
  metricsStore.requests.push({
    method,
    status,
    responseTime,
    timestamp: Date.now()
  });

  // Keep only last 1000 requests to prevent memory issues
  if (metricsStore.requests.length > 1000) {
    metricsStore.requests = metricsStore.requests.slice(-1000);
  }
};

/**
 * Record error metrics
 */
export const recordErrorMetric = (errorType: string): void => {
  metricsStore.errors.push({
    type: errorType,
    timestamp: Date.now()
  });

  // Keep only last 500 errors
  if (metricsStore.errors.length > 500) {
    metricsStore.errors = metricsStore.errors.slice(-500);
  }
};

/**
 * Middleware to collect request metrics
 */
export const metricsCollectionMiddleware = (req: Request, res: Response, next: Function): void => {
  const startTime = Date.now();
  
  const originalSend = res.send;
  res.send = function(data) {
    const responseTime = Date.now() - startTime;
    recordRequestMetric(req.method, res.statusCode, responseTime);
    return originalSend.call(this, data);
  };
  
  next();
};