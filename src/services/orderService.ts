import { Prisma, Order, OrderItem } from '@prisma/client';
import { prisma } from '../prisma/client';
import { BaseService, ServiceDependencies } from './baseService';
import { NotFoundError, ValidationError } from '../utils/errors';
import { CreateOrderInput } from '../validationSchemas';

/**
 * @typedef {Object} OrderWithItems - Type représentant une commande avec ses articles.
 * OrderService - handles order logic
 */
export class OrderService extends BaseService {
  constructor(dependencies: ServiceDependencies) {
    super(dependencies);
  }

  /**
   * Create a new order
   */
  async createOrder(input: CreateOrderInput, merchantId: string, userId: string): Promise<{ success: true; message: string; data: Order & { orderItems: OrderItem[] } }> {
    return this.measurePerformance('createOrder', async () => {
      this.log('Creating order', {
        merchantId,
        itemCount: input.orderItems?.length,
      });

      if (!input.orderItems || input.orderItems.length === 0) {
        throw new ValidationError('Order must contain at least one item');
      }

      // Calculate total
      const totalAmount = input.orderItems.reduce( // input.orderItems est déjà typé par CreateOrderInput
        (sum: number, item) => sum + item.price * item.quantity,
        0
      );

      // Create order in transaction
      const result = await this.transaction(async (tx) => {
        const order = await tx.order.create({
          data: {
            customerName: input.customerName,
            customerEmail: input.customerEmail,
            customerPhone: input.customerPhone,
            deliveryAddress: input.deliveryAddress,
            status: 'pending',
            totalAmount,
            paymentMethod: input.paymentMethod,
            deliveryMethod: input.deliveryMethod,
            merchantId,
            orderItems: {
              create: input.orderItems.map((item) => ({ // item est maintenant typé
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
              })),
            },
          },
          include: {
            orderItems: true,
          },
        });

        return order;
      });

      // Log activity
      await this.logActivity({
        userId,
        merchantId,
        action: 'ORDER_CREATED',
        resourceType: 'Order',
        resourceId: result.id,
        oldValue: null,
        newValue: result,
      });

      this.log('Order created successfully', {
        orderId: result.id,
        merchantId,
      });

      return {
        success: true,
        message: 'Order created successfully',
        data: result,
      };
    });
  }

  /**
   * List orders for merchant
   */
  async listOrders(
    merchantId: string,
    options: {
      page: number;
      limit: number;
      status?: string;
    }
  ): Promise<{ success: true; data: { orders: (Order & { orderItems: OrderItem[] })[]; pagination: { page: number; limit: number; total: number; totalPages: number; } } }> {
    return this.measurePerformance('listOrders', async () => {
      this.debug('Listing orders', {
        merchantId,
        page: options.page,
        limit: options.limit,
      });

      const skip = (options.page - 1) * options.limit;

      const where: Prisma.OrderWhereInput = { merchantId }; // Typage fort
      if (options.status) {
        where.status = options.status;
      }

      const total = await this.prisma.order.count({ where });

      const orders = await this.prisma.order.findMany({
        where,
        skip,
        take: options.limit,
        include: {
          orderItems: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      this.log(`Found ${orders.length} orders`, { merchantId });

      return {
        success: true,
        data: {
          orders,
          pagination: {
            page: options.page,
            limit: options.limit,
            total,
            totalPages: Math.ceil(total / options.limit),
          },
        },
      };
    });
  }

  /**
   * Get single order
   */
  async getOrderById(orderId: string, merchantId: string): Promise<{ success: true; data: Order & { orderItems: OrderItem[] } }> {
    return this.measurePerformance('getOrderById', async () => {
      this.debug('Getting order', { orderId, merchantId });

      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
        include: {
          orderItems: true,
        },
      });

      if (!order) {
        throw new NotFoundError('Order');
      }

      if (order.merchantId !== merchantId) {
        this.logSecurity('Cross-tenant order access attempt', {
          orderId,
          requestedMerchantId: merchantId,
          orderMerchantId: order.merchantId,
        });
        throw new NotFoundError('Order');
      }

      this.log('Order retrieved', { orderId });

      return {
        success: true,
        data: order,
      };
    });
  }

  /**
   * Update order status
   */
  async updateOrderStatus(
    orderId: string,
    status: string,
    merchantId: string,
    userId: string
  ): Promise<{ success: true; message: string; data: Order & { orderItems: OrderItem[] } }> {
    return this.measurePerformance('updateOrderStatus', async () => {
      this.debug('Updating order status', { orderId, status, merchantId });

      const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        throw new ValidationError('Invalid order status');
      }

      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        throw new NotFoundError('Order');
      }

      if (order.merchantId !== merchantId) {
        this.logSecurity('Cross-tenant order update attempt', {
          orderId,
          requestedMerchantId: merchantId,
          orderMerchantId: order.merchantId,
        });
        throw new NotFoundError('Order');
      }

      const oldOrder = { ...order }; // Capture old state

      const updatedOrder = await this.prisma.order.update({
        where: { id: orderId },
        data: { status },
        include: {
          orderItems: true,
        },
      });

      this.log('Order updated successfully', { orderId, status });

      // Log activity
      await this.logActivity({
        userId,
        merchantId,
        action: 'ORDER_STATUS_UPDATED',
        resourceType: 'Order',
        resourceId: updatedOrder.id,
        oldValue: oldOrder,
        newValue: updatedOrder,
      });

      return {
        success: true,
        message: 'Order updated successfully',
        data: updatedOrder,
      };
    });
  }

  /**
   * Delete order
   */
  async deleteOrder(orderId: string, merchantId: string, userId: string): Promise<{ success: true; message: string }> {
    return this.measurePerformance('deleteOrder', async () => {
      this.debug('Deleting order', { orderId, merchantId });

      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        throw new NotFoundError('Order');
      }

      if (order.merchantId !== merchantId) {
        this.logSecurity('Cross-tenant order deletion attempt', {
          orderId,
          requestedMerchantId: merchantId,
          orderMerchantId: order.merchantId,
        });
        throw new NotFoundError('Order');
      }

      const deletedOrder = { ...order }; // Capture state before deletion

      await this.prisma.orderItem.deleteMany({
        where: { orderId },
      });

      await this.prisma.order.delete({
        where: { id: orderId },
      });

      this.log('Order deleted successfully', { orderId });

      // Log activity
      await this.logActivity({
        userId,
        merchantId,
        action: 'ORDER_DELETED',
        resourceType: 'Order',
        resourceId: orderId,
        oldValue: deletedOrder,
        newValue: null,
      });

      return {
        success: true,
        message: 'Order deleted successfully',
      };
    });
  }
}

// Export singleton instance
export const orderService = new OrderService({
  prisma,
});