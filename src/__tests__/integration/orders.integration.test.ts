// @ts-nocheck
import request from 'supertest';
import app from '../../app';
import { orderService } from '../../services/orderService';
import { generateToken } from '../../utils/jwt';
import { PaymentMethodEnum, DeliveryMethodEnum } from '../../types/order';

const merchantId = 'c123456789012345678901234';

describe('Orders integration (mocked service)', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('POST /api/orders -> 201 (requires auth)', async () => {
    jest.spyOn(orderService, 'createOrder').mockResolvedValue({
      success: true,
      message: 'Order created successfully',
      data: { id: 'order-1' },
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const payload = {
      customerName: 'Jane Doe',
      customerEmail: 'jane@example.com',
      customerPhone: '123456789',
      deliveryAddress: '12345 Test St',
      paymentMethod: PaymentMethodEnum.ONLINE,
      deliveryMethod: DeliveryMethodEnum.DELIVERY,
      orderItems: [{ productId: 'prod-1', quantity: 2, price: 10 }],
    };

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/orders -> 200 (requires auth)', async () => {
    jest.spyOn(orderService, 'listOrders').mockResolvedValue({
      success: true,
      data: { orders: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/orders/:id -> 200 (requires auth)', async () => {
    jest.spyOn(orderService, 'getOrderById').mockResolvedValue({
      success: true,
      data: { id: 'order-1', merchantId },
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const res = await request(app)
      .get('/api/orders/order-1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('PATCH /api/orders/:id/status -> 200 (requires auth)', async () => {
    jest.spyOn(orderService, 'updateOrderStatus').mockResolvedValue({
      success: true,
      message: 'Order updated successfully',
      data: { id: 'order-1', status: 'confirmed' },
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const res = await request(app)
      .patch('/api/orders/order-1/status')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'confirmed' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('DELETE /api/orders/:id -> 200 (requires auth)', async () => {
    jest.spyOn(orderService, 'deleteOrder').mockResolvedValue({
      success: true,
      message: 'Order deleted successfully',
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const res = await request(app)
      .delete('/api/orders/order-1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
