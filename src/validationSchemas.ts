/**
 * Centralized Zod validation schemas
 * All validation rules in one place
 */

import { z } from 'zod';
import { VALIDATION_MESSAGES, PAGINATION, PRODUCT_CONFIG } from './constants';
import { DeliveryMethodEnum, PaymentMethodEnum } from './types/order';

// ============================================
// COMMON SCHEMAS
// ============================================

export const IdSchema = z.string().cuid('Invalid ID format');

export const IdParamSchema = z.object({
  id: IdSchema,
});

// ============================================
// AUTH SCHEMAS
// ============================================

export const RegisterSchema = z.object({
  merchantName: z
    .string()
    .min(2, VALIDATION_MESSAGES.MERCHANT_NAME_REQUIRED)
    .max(100),
  email: z
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID),
  password: z
    .string()
    .min(6, VALIDATION_MESSAGES.PASSWORD_TOO_SHORT)
    .max(100),
  phone: z
    .string()
    .min(9, VALIDATION_MESSAGES.PHONE_INVALID)
    .max(20),
  address: z
    .string()
    .min(5, VALIDATION_MESSAGES.ADDRESS_REQUIRED)
    .max(255),
});

export const LoginSchema = z.object({
  email: z
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID),
  password: z
    .string()
    .min(1, 'Password required'),
});

// ============================================
// PRODUCT SCHEMAS
// ============================================

export const CreateProductSchema = z.object({
  name: z
    .string()
    .min(2, VALIDATION_MESSAGES.PRODUCT_NAME_REQUIRED)
    .max(100, VALIDATION_MESSAGES.PRODUCT_NAME_REQUIRED),
  description: z
    .string()
    .max(500, VALIDATION_MESSAGES.PRODUCT_DESCRIPTION_TOO_LONG)
    .optional(),
  price: z
    .number()
    .positive(VALIDATION_MESSAGES.PRODUCT_PRICE_INVALID)
    .finite(VALIDATION_MESSAGES.PRODUCT_PRICE_INVALID)
    .min(PRODUCT_CONFIG.MIN_PRICE)
    .max(PRODUCT_CONFIG.MAX_PRICE),
  image: z
    .string()
    .url(VALIDATION_MESSAGES.PRODUCT_IMAGE_INVALID)
    .optional(),
  category: z
    .string()
    .max(50, VALIDATION_MESSAGES.PRODUCT_CATEGORY_TOO_LONG)
    .optional(),
  stock: z
    .number()
    .int(VALIDATION_MESSAGES.PRODUCT_STOCK_INVALID)
    .nonnegative(VALIDATION_MESSAGES.PRODUCT_STOCK_INVALID)
    .min(PRODUCT_CONFIG.MIN_STOCK)
    .max(PRODUCT_CONFIG.MAX_STOCK)
    .optional(),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const ListProductsQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce
    .number()
    .int()
    .positive()
    .default(PAGINATION.DEFAULT_PAGE),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(PAGINATION.MAX_LIMIT)
    .default(PAGINATION.DEFAULT_LIMIT),
});

// ============================================
// ORDER SCHEMAS
// ============================================

export const OrderItemSchema = z.object({
  productId: z.string(),
  quantity: z
    .number()
    .int()
    .positive(VALIDATION_MESSAGES.ORDER_QUANTITY_INVALID),
  price: z
    .number()
    .positive()
});

export const CreateOrderSchema = z.object({
  customerName: z
    .string()
    .min(2)
    .max(100),
  customerEmail: z.string().email(VALIDATION_MESSAGES.EMAIL_INVALID),
  customerPhone: z
    .string()
    .min(9)
    .max(20),
  deliveryAddress: z
    .string()
    .min(5)
    .max(255),
  customerNotes: z
    .string()
    .max(500)
    .optional(),
  paymentMethod: z.nativeEnum(PaymentMethodEnum),
  deliveryMethod: z.nativeEnum(DeliveryMethodEnum),
  orderItems: z
    .array(OrderItemSchema)
    .min(1, VALIDATION_MESSAGES.ORDER_ITEMS_REQUIRED),
});

export const ListOrdersQuerySchema = z.object({
  status: z.string().optional(),
  page: z.coerce
    .number()
    .int()
    .positive()
    .default(1),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(20),
});

// ============================================
// PAGINATION SCHEMAS
// ============================================

export const PaginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .positive()
    .default(1),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(10),
});

// ============================================
// TYPE EXPORTS
// ============================================

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
export type ListProductsQuery = z.infer<typeof ListProductsQuerySchema>;
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type ListOrdersQuery = z.infer<typeof ListOrdersQuerySchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;
export type IdParamInput = z.infer<typeof IdParamSchema>;
