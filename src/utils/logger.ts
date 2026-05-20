/**
 * Logger utility - structured logging
 * Ready to integrate with Winston or Pino
 */

export interface LogContext {
  [key: string]: any;
}

class LoggerImpl {
  isDev = process.env.NODE_ENV === 'development';
  context: LogContext = {};

  /**
   * Set context for all subsequent logs
   */
  setContext(context: LogContext): void {
    this.context = { ...this.context, ...context };
  }

  /**
   * Clear context
   */
  clearContext(): void {
    this.context = {};
  }

  info(message: string, context?: LogContext): void {
    const log = {
      level: 'info',
      timestamp: new Date().toISOString(),
      message,
      ...this.context,
      ...context,
    };
    console.log(JSON.stringify(log));
  }

  warn(message: string, context?: LogContext): void {
    const log = {
      level: 'warn',
      timestamp: new Date().toISOString(),
      message,
      ...this.context,
      ...context,
    };
    console.warn(JSON.stringify(log));
  }

  error(message: string, context?: LogContext): void {
    const log = {
      level: 'error',
      timestamp: new Date().toISOString(),
      message,
      ...this.context,
      ...context,
    };
    console.error(JSON.stringify(log));
  }

  debug(message: string, context?: LogContext): void {
    if (this.isDev) {
      const log = {
        level: 'debug',
        timestamp: new Date().toISOString(),
        message,
        ...this.context,
        ...context,
      };
      console.debug(JSON.stringify(log));
    }
  }

  /**
   * Security logging
   */
  security(message: string, context?: LogContext): void {
    const log = {
      level: 'security',
      timestamp: new Date().toISOString(),
      message,
      ...this.context,
      ...context,
    };
    console.warn(JSON.stringify(log));
  }

  /**
   * Performance logging
   */
  performance(operation: string, duration: number, context?: LogContext): void {
    const log = {
      level: 'performance',
      timestamp: new Date().toISOString(),
      operation,
      duration: `${duration}ms`,
      ...this.context,
      ...context,
    };
    if (duration > 1000) {
      console.warn(JSON.stringify(log));
    } else {
      console.log(JSON.stringify(log));
    }
  }
}

// Export singleton instance (not the class)
export const logger = new LoggerImpl();