import { z } from 'zod';

// Schéma pour créer un produit
export const createProductSchema = z.object({
  name: z.string()
    .min(2, 'Product name required')
    .max(100, 'Product name too long'),
  
  description: z.string()
    .max(500, 'Description too long')
    .optional()
    .nullable(),
  
  price: z.number()
    .positive('Price must be greater than 0')
    .finite('Price must be a valid number'),
  
  image: z.string()
    .url('Invalid image URL')
    .optional()
    .nullable(),
  
  category: z.string()
    .max(50, 'Category too long')
    .optional()
    .nullable(),
  
  stock: z.number()
    .int('Stock must be a whole number')
    .nonnegative('Stock cannot be negative')
    .optional()
    .nullable(),
});

// Schéma pour modifier un produit
export const updateProductSchema = createProductSchema.partial();

// Type pour créer produit
export type CreateProductInput = z.infer<typeof createProductSchema>;

// Type pour modifier produit
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

// Schéma pour les query params (lister avec filtres)
export const listProductsQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;