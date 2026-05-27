// @ts-nocheck
import request from 'supertest';
import app from '../../app';
import { productService } from '../../services/productService';
import { generateToken } from '../../utils/jwt';

const merchantId = 'c123456789012345678901234';

describe('Products integration (mocked service)', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('POST /api/products -> 201 (requires auth)', async () => {
    jest.spyOn(productService, 'createProduct').mockResolvedValue({
      success: true,
      message: 'Product created successfully',
      data: { id: 'prod-1', name: 'P' },
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Product', price: 10 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/products -> 200 (requires auth)', async () => {
    jest.spyOn(productService, 'listProducts').mockResolvedValue({
      success: true,
      data: { products: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    } as any);

    const token = generateToken({ userId: 'u1', merchantId, email: 'a@b.com' } as any);

    const res = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
