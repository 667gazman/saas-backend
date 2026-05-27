/**
 * Cache Service
 * Provides in-memory caching abstraction
 * Ready for Redis integration in production
 */

export interface CacheOptions {
  ttl?: number; // TTL in milliseconds
}

/**
 * In-memory cache store
 */
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class CacheService {
  private store = new Map<string, CacheEntry<any>>();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startCleanupInterval();
  }

  /**
   * Get value from cache
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Set value in cache
   */
  set<T>(key: string, value: T, options: CacheOptions = {}): void {
    const ttl = options.ttl || 5 * 60 * 1000; // Default 5 minutes
    const expiresAt = Date.now() + ttl;

    this.store.set(key, {
      value,
      expiresAt,
    });
  }

  /**
   * Delete value from cache
   */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Clear all entries matching pattern
   */
  deletePattern(pattern: RegExp): number {
    let deleted = 0;
    for (const key of this.store.keys()) {
      if (pattern.test(key)) {
        this.store.delete(key);
        deleted++;
      }
    }
    return deleted;
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean {
    const entry = this.store.get(key);
    if (!entry) return false;

    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Get or set value
   * If key exists in cache, return it
   * Otherwise, call getter function, cache result, and return
   */
  async getOrSet<T>(
    key: string,
    getter: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    // Try to get from cache
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    // Get fresh value
    const value = await getter();

    // Cache it
    this.set(key, value, options);

    return value;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.store.size,
      keys: Array.from(this.store.keys()),
    };
  }

  /**
   * Start automatic cleanup of expired entries
   */
  private startCleanupInterval(): void {
    // Run cleanup every minute
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      let cleaned = 0;

      for (const [key, entry] of this.store.entries()) {
        if (entry.expiresAt < now) {
          this.store.delete(key);
          cleaned++;
        }
      }

      if (cleaned > 0) {
        console.debug(`[CacheService] Cleaned up ${cleaned} expired entries`);
      }
    }, 60 * 1000); // 1 minute

    // Allow process to exit even if interval is running
    this.cleanupInterval.unref();
  }

  /**
   * Stop cleanup interval
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.store.clear();
  }
}

/**
 * Global cache instance
 */
export const cacheService = new CacheService();

/**
 * Cache key generator helpers
 */
export const cacheKeys = {
  product: (merchantId: string, productId: string) => `product:${merchantId}:${productId}`,
  productsList: (merchantId: string, page: number, limit: number, search?: string) =>
    `products:${merchantId}:${page}:${limit}:${search || 'all'}`,
  order: (merchantId: string, orderId: string) => `order:${merchantId}:${orderId}`,
  ordersList: (merchantId: string, page: number, limit: number) =>
    `orders:${merchantId}:${page}:${limit}`,
  user: (userId: string) => `user:${userId}`,
  merchantProducts: (merchantId: string) => `products:${merchantId}:*`,
};