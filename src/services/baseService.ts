import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

/**
 * Service dependencies interface
 */
export interface ServiceDependencies {
  prisma: PrismaClient;
}

/**
 * Base service class with common utilities
 */
export abstract class BaseService {
  protected prisma: PrismaClient;

  constructor(deps: ServiceDependencies) {
    this.prisma = deps.prisma;
  }

  /**
   * Logs an activity to the audit trail.
   * Does not throw an error if logging fails to avoid blocking the main transaction.
   */
  protected async logActivity(params: {
    merchantId: string;
    userId?: string;
    action: string;
    resourceType: string;
    resourceId: string;
    oldValue?: any;
    newValue?: any;
  }): Promise<void> {
    try {
      await this.prisma.activityLog.create({
        data: {
          ...params,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      logger.error('Failed to record activity log', { error, params });
    }
  }

  /**
   * Log info level message
   */
  protected log(message: string, context?: Record<string, any>): void {
    logger.info(`[${this.constructor.name}] ${message}`, context);
  }

  /**
   * Log warn level message
   */
  protected warn(message: string, context?: Record<string, any>): void {
    logger.warn(`[${this.constructor.name}] ${message}`, context);
  }

  /**
   * Log error level message
   */
  protected error(message: string, context?: Record<string, any>): void {
    logger.error(`[${this.constructor.name}] ${message}`, context);
  }

  /**
   * Log debug level message
   */
  protected debug(message: string, context?: Record<string, any>): void {
    if (process.env.NODE_ENV === 'development') {
      logger.debug(`[${this.constructor.name}] ${message}`, context);
    }
  }

  /**
   * Log security level message
   */
  protected logSecurity(message: string, context?: Record<string, any>): void {
    logger.security(`[${this.constructor.name}] ${message}`, context);
  }

  /**
   * Measure operation performance
   */
  protected async measurePerformance<T>(
    operation: string,
    fn: () => Promise<T>,
    context?: Record<string, any>
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      logger.performance(operation, duration, {
        service: this.constructor.name,
        ...context,
      });
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      logger.performance(operation, duration, {
        service: this.constructor.name,
        error: error instanceof Error ? error.message : 'Unknown error',
        ...context,
      });
      throw error;
    }
  }

  /**
   * Execute database transaction
   */
  protected async transaction<T>(
    fn: (tx: PrismaClient) => Promise<T>
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      return fn(tx as PrismaClient);
    });
  }
}