import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';
import { BaseService, ServiceDependencies } from './baseService';
import { NotFoundError, ValidationError } from '../utils/errors';
import { Product } from '@prisma/client'; // Import Product type from Prisma
import { cacheService, cacheKeys } from './cacheService';
import {
  CreateProductInput,
  UpdateProductInput,
  ListProductsQuery,
} from '../types/product';

/**
 * ProductService - handles product logic
 */
export class ProductService extends BaseService {
  constructor(dependencies: ServiceDependencies) {
    super(dependencies);
  }

  /**
   * Create a new product
   */
  async createProduct(
    input: CreateProductInput,
    merchantId: string,
    userId: string
  ): Promise<{ success: true; message: string; data: Product }> {
    return this.measurePerformance('createProduct', async () => {
      this.log('Creating product', {
        merchantId,
        name: input.name,
      });

      const product = await this.prisma.product.create({
        data: {
          name: input.name,
          description: input.description,
          price: input.price,
          image: input.image,
          category: input.category,
          stock: input.stock,
          merchantId,
        },
      });

      this.log('Product created successfully', {
        productId: product.id,
        merchantId,
      });
      
      // Log activity
      await this.logActivity({
        userId,
        merchantId,
        action: 'PRODUCT_CREATED',
        resourceType: 'Product',
        resourceId: product.id,
        oldValue: null,
        newValue: product,
      });

      // Invalidate list cache for this merchant
      const pattern = new RegExp(`products:${merchantId}:.*`);
      await cacheService.deletePattern(pattern);
      this.debug('Cache invalidated for merchant products list', { merchantId });

      return {
        success: true,
        message: 'Product created successfully',
        data: product,
      };
    });
  }

  /**
   * List products for merchant
   */
  async listProducts(
    merchantId: string,
    options: {
      category?: string;
      search?: string;
      page: number;
      limit: number;
    }
  ): Promise<{ success: true; data: { products: Product[]; pagination: { page: number; limit: number; total: number; totalPages: number; } } }> {
    return this.measurePerformance('listProducts', async () => {
      this.debug('Listing products', {
        merchantId,
        page: options.page,
        limit: options.limit,
      });

      const cacheKey = cacheKeys.productsList(
        merchantId,
        options.page,
        options.limit,
        options.search || options.category
      );

      return cacheService.getOrSet(cacheKey, async () => {
        const skip = (options.page - 1) * options.limit;
        const where: Prisma.ProductWhereInput = { merchantId };

        if (options.category) where.category = options.category;
        if (options.search) {
          where.OR = [
            { name: { contains: options.search, mode: 'insensitive' } },
            { description: { contains: options.search, mode: 'insensitive' } },
          ];
        }

        const [total, products] = await Promise.all([
          this.prisma.product.count({ where }),
          this.prisma.product.findMany({
            where,
            skip,
            take: options.limit,
            orderBy: { createdAt: 'desc' },
          })
        ]);

        return {
          success: true,
          where,
          data: {
            products,
            pagination: {
              page: options.page,
              limit: options.limit,
              total,
              totalPages: Math.ceil(total / options.limit),
            },
          },
        };
      }, { ttl: 300000 }); // 5 minutes
    });
  }

  /**
   * Get single product
   */
  async getProductById(productId: string, merchantId: string): Promise<{ success: true; data: Product }> {
    return this.measurePerformance('getProductById', async () => {
      this.debug('Getting product', { productId, merchantId });

      const product = await this.prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundError('Product');
      }

      // Verify merchant owns product
      if (product.merchantId !== merchantId) {
        this.logSecurity('Cross-tenant product access attempt', {
          productId,
          requestedMerchantId: merchantId,
          productMerchantId: product.merchantId,
        });
        throw new NotFoundError('Product');
      }

      this.log('Product retrieved', { productId });

      return {
        success: true,
        data: product,
      };
    });
  }

  /**
   * Update product
   */
  async updateProduct(
    productId: string,
    input: UpdateProductInput,
    merchantId: string,
    userId: string
  ): Promise<{ success: true; message: string; data: Product }> {
    return this.measurePerformance('updateProduct', async () => {
      this.debug('Updating product', { productId, merchantId });

      // Check product exists and belongs to merchant
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundError('Product');
      }

      if (product.merchantId !== merchantId) {
        this.logSecurity('Cross-tenant product update attempt', {
          productId,
          requestedMerchantId: merchantId,
          productMerchantId: product.merchantId,
        });
        throw new NotFoundError('Product');
      }

      const oldProduct = { ...product }; // Capture old state

      // Invalidate caches
      await cacheService.delete(cacheKeys.product(merchantId, productId));
      await cacheService.deletePattern(new RegExp(`products:${merchantId}:.*`));

      // Update product
      const updatedProduct = await this.prisma.product.update({
        where: { id: productId },
        data: {
          ...(input.name && { name: input.name }),
          ...(input.description !== undefined && {
            description: input.description,
          }),
          ...(input.price && { price: input.price }),
          ...(input.image !== undefined && { image: input.image }),
          ...(input.category !== undefined && { category: input.category }),
          ...(input.stock !== undefined && { stock: input.stock }),
        },
      });

      this.log('Product updated successfully', { productId });
      
      // Log activity
      await this.logActivity({
        userId,
        merchantId,
        action: 'PRODUCT_UPDATED',
        resourceType: 'Product',
        resourceId: updatedProduct.id,
        oldValue: oldProduct,
        newValue: updatedProduct,
      });

      return {
        success: true,
        message: 'Product updated successfully',
        data: updatedProduct,
      };
    });
  }

  /**
   * Delete product
   */
  async deleteProduct(
    productId: string,
    merchantId: string,
    userId: string
  ): Promise<{ success: true; message: string }> {
    return this.measurePerformance('deleteProduct', async () => {
      this.debug('Deleting product', { productId, merchantId });

      // Check product exists and belongs to merchant
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundError('Product');
      }

      if (product.merchantId !== merchantId) {
        this.logSecurity('Cross-tenant product deletion attempt', {
          productId,
          requestedMerchantId: merchantId,
          productMerchantId: product.merchantId,
        });
        throw new NotFoundError('Product');
      }

      const deletedProduct = { ...product }; // Capture state before deletion

      // Invalidate caches
      await cacheService.delete(cacheKeys.product(merchantId, productId));
      await cacheService.deletePattern(new RegExp(`products:${merchantId}:.*`));

      // Delete product
      await this.prisma.product.delete({
        where: { id: productId },
      });

      this.log('Product deleted successfully', { productId });
      
      // Log activity
      await this.logActivity({
        userId,
        merchantId,
        action: 'PRODUCT_DELETED',
        resourceType: 'Product',
        resourceId: productId,
        oldValue: deletedProduct,
        newValue: null,
      });

      return {
        success: true,
        message: 'Product deleted successfully',
      };
    });
  }
}

// Export singleton instance
export const productService = new ProductService({
  prisma,
}); 