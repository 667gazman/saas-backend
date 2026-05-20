/**
 * Pagination Utilities
 */

/**
 * Pagination params
 */
export interface PaginationParams {
  page: number;
  limit: number;
}

/**
 * Calculate skip for database queries
 */
export function calculateSkip(page: number, limit: number): number {
  return Math.max(0, (page - 1) * limit);
}

/**
 * Validate pagination params
 */
export function validatePagination(
  page: unknown,
  limit: unknown,
  maxLimit: number = 100
): { page: number; limit: number } {
  let parsedPage = 1;
  let parsedLimit = 10;

  if (typeof page === 'string') {
    const p = parseInt(page, 10);
    if (!isNaN(p) && p > 0) {
      parsedPage = p;
    }
  } else if (typeof page === 'number' && page > 0) {
    parsedPage = page;
  }

  if (typeof limit === 'string') {
    const l = parseInt(limit, 10);
    if (!isNaN(l) && l > 0 && l <= maxLimit) {
      parsedLimit = l;
    }
  } else if (typeof limit === 'number' && limit > 0 && limit <= maxLimit) {
    parsedLimit = limit;
  }

  return { page: parsedPage, limit: parsedLimit };
}

/**
 * Calculate pagination response
 */
export function calculatePagination(
  page: number,
  limit: number,
  total: number
) {
  const totalPages = Math.ceil(total / limit);
  const hasMore = page * limit < total;
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    total,
    totalPages,
    hasMore,
    skip,
  };
}

/**
 * Validate product pagination
 */
export function validateProductPagination(page: unknown, limit: unknown) {
  return validatePagination(page, limit, 100);
}

/**
 * Validate order pagination
 */
export function validateOrderPagination(page: unknown, limit: unknown) {
  return validatePagination(page, limit, 100);
}

/**
 * Cursor-based pagination (for future use with large datasets)
 */
export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

/**
 * Cursor pagination helper
 */
export function decodeCursor(cursor?: string): string | null {
  if (!cursor) return null;
  try {
    return Buffer.from(cursor, 'base64').toString('utf-8');
  } catch {
    return null;
  }
}

/**
 * Encode cursor
 */
export function encodeCursor(id: string): string {
  return Buffer.from(id, 'utf-8').toString('base64');
}
