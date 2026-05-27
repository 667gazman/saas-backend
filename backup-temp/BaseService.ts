import { PrismaClient } from '@prisma/client';
import { logger, LogContext } from '../utils/logger';

/**
 * Service dependencies
 */
export interface ServiceDependencies {
  prisma: PrismaClient;
}

/**
 * Base service class with DI and common utilities
 */
export class BaseService {
  protected prisma: PrismaClient;
  protected logger = logger;
  protected serviceName: string;

  constructor(dependencies: ServiceDependencies) {
    this.prisma = dependencies.prisma;
    this.serviceName = this.constructor.name;
  }

  /**
   * Set logger context
   */
  protected setLoggerContext(context: LogContext): void {
    this.logger.setContext({
      service: this.serviceName,
      ...context,
    });
  }

  /**
   * Clear logger context
   */
  protected clearLoggerContext(): void {
    this.logger.clearContext();
  }

  /**
   * Log info (shorthand for logger.info)
   */
  protected log(message: string, context?: LogContext): void {
    this.logger.info(`[${this.serviceName}] ${message}`, context);
  }

  /**
   * Log warning
   */
  protected warn(message: string, context?: LogContext): void {
    this.logger.warn(`[${this.serviceName}] ${message}`, context);
  }

  /**
   * Log error
   */
  protected error(message: string, context?: LogContext): void {
    this.logger.error(`[${this.serviceName}] ${message}`, context);
  }

  /**
   * Log debug (only in development)
   */
  protected debug(message: string, context?: LogContext): void {
    if (process.env.NODE_ENV === 'development') {
      this.logger.debug(`[${this.serviceName}] ${message}`, context);
    }
  }

  /**
   * Log security event
   */
  protected logSecurity(message: string, context?: LogContext): void {
    this.logger.security(`[${this.serviceName}] ${message}`, context);
  }

  /**
   * Measure operation performance
   */
  protected async measurePerformance<T>(
    operation: string,
    fn: () => Promise<T>,
    context?: LogContext
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      this.logger.performance(operation, duration, {
        service: this.serviceName,
        ...context,
      });
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      this.logger.performance(operation, duration, {
        service: this.serviceName,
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

  /**
   * Handle service error
   */
  protected handleError(error: unknown, context?: LogContext): never {
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    this.error(message, context);
    throw error;
  }
}