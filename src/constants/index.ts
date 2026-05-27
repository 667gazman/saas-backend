/**
 * Validates and sanitizes CORS origins
 */
const validateOrigins = (origins: string): string[] => {
  const originList = origins.split(',').map(o => o.trim());
  const isProd = process.env.NODE_ENV === 'production';

  return originList.filter(origin => {
    if (!origin || origin === '*') return false; // Reject wildcards
    
    try {
      const url = new URL(origin);
      
      // Reject localhost in production for security
      if (isProd && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) {
        // eslint-disable-next-line no-console
        console.warn(`[CORS] Rejected localhost origin in production: ${origin}`);
        return false;
      }

      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      // eslint-disable-next-line no-console
      console.error(`[CORS] Invalid origin URL skipped: ${origin}`);
      return false;
    }
  });
};

const defaultOrigins = process.env.NODE_ENV === 'production' 
  ? 'https://app.votre-saas.com' 
  : 'http://localhost:3000,http://localhost:3001';

/**
 * HTTP Configuration constants
 */
export const HTTP_CONFIG = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  ALLOWED_ORIGINS: validateOrigins(process.env.CORS_ORIGIN || defaultOrigins),
  GLOBAL_RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000,
  GLOBAL_RATE_LIMIT_MAX_REQUESTS: 100,
  REQUEST_TIMEOUT_MS: 30000,
  JSON_PAYLOAD_LIMIT: '10mb',
  URL_ENCODED_PAYLOAD_LIMIT: '10mb',
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

/**
 * Security headers configuration
 */
export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
};

/**
 * Authentication constants
 */
export const AUTH_CONFIG = {
  JWT_SECRET: process.env.JWT_SECRET || 'default-secret',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 128,
  REFRESH_TOKEN_EXPIRE: '30d',
  LOGIN_ATTEMPTS_LIMIT: 5,
  LOGIN_ATTEMPTS_WINDOW_MS: 15 * 60 * 1000,
};

/**
 * Product configuration
 */
export const PRODUCT_CONFIG = {
  MIN_PRICE: 0,
  MAX_PRICE: 999999,
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MIN_STOCK: 0,
  MAX_STOCK: 999999,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_LIMIT: 100,
};

/**
 * Order configuration
 */
export const ORDER_CONFIG = {
  MIN_QUANTITY: 1,
  MAX_QUANTITY: 999,
  ORDER_STATUSES: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
  PAYMENT_METHODS: ['cash_on_delivery', 'online'],
  DELIVERY_METHODS: ['pickup', 'delivery'],
  MAX_LIMIT: 100,
};

/**
 * Database constants
 */
export const DB_CONFIG = {
  MAX_POOL_SIZE: 20,
  MIN_POOL_SIZE: 5,
  IDLE_TIMEOUT: 10000,
};

/**
 * Validation messages
 */
export const VALIDATION_MESSAGES = {
  // General
  REQUIRED_FIELD: 'This field is required',
  INVALID_FORMAT: 'Invalid format',
  TOO_SHORT: 'Value is too short',
  TOO_LONG: 'Value is too long',
  
  // Auth
  MERCHANT_NAME_REQUIRED: 'Merchant name is required',
  EMAIL_INVALID: 'Invalid email address',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  PHONE_INVALID: 'Invalid phone number',
  ADDRESS_REQUIRED: 'Address is required',
  
  // Password
  PASSWORD_TOO_SHORT: 'Password must be at least 6 characters',
  PASSWORD_TOO_LONG: 'Password must not exceed 128 characters',
  PASSWORD_MISMATCH: 'Passwords do not match',
  
  // Product
  PRODUCT_NAME_REQUIRED: 'Product name is required',
  PRODUCT_PRICE_REQUIRED: 'Product price is required',
  PRODUCT_PRICE_INVALID: 'Product price must be greater than 0',
  PRODUCT_STOCK_INVALID: 'Product stock must be non-negative',
  PRODUCT_DESCRIPTION_TOO_LONG: 'Product description is too long',
  PRODUCT_IMAGE_INVALID: 'Invalid image URL',
  PRODUCT_CATEGORY_TOO_LONG: 'Category is too long',
  
  // Order
  ORDER_ITEMS_REQUIRED: 'Order must contain at least one item',
  ORDER_QUANTITY_INVALID: 'Quantity must be between 1 and 999',
  ORDER_INVALID_STATUS: 'Invalid order status',
};

/**
 * Error messages
 */
export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  INVALID_INPUT: 'Invalid input provided',
  MISSING_REQUIRED_FIELD: 'Missing required field',
  NOT_FOUND: 'Resource not found',
  DUPLICATE_ENTRY: 'Duplicate entry',
  INTERNAL_ERROR: 'Internal server error',
  SERVICE_UNAVAILABLE: 'Service unavailable',
  TOO_MANY_REQUESTS: 'Too many requests, please try again later',
  TENANT_REQUIRED: 'Tenant/Merchant ID is required',
  TENANT_INVALID: 'Invalid tenant/merchant',
  AUTH_EMAIL_EXISTS: 'Email already registered',
};
/**
 * Success messages
 */
export const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Registration successful',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PRODUCT_CREATED: 'Product created successfully',
  PRODUCT_UPDATED: 'Product updated successfully',
  PRODUCT_DELETED: 'Product deleted successfully',
  ORDER_CREATED: 'Order created successfully',
  ORDER_UPDATED: 'Order updated successfully',
  ORDER_DELETED: 'Order deleted successfully',
};

/**
 * Routes configuration
 */
export const ROUTES = {
  HEALTH: '/api/health',
  AUTH: '/api/auth',
  PRODUCTS: '/api/products',
  ORDERS: '/api/orders',
  USERS: '/api/users',
};

/**
 * Pagination defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};