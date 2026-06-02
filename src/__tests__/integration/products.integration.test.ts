import request from 'supertest';
import app from '../../app';
import { prisma } from '../../prisma/client';
import { generateToken } from '../../utils/jwt';
import { cleanDatabase } from '../../setup';

describe('Products Integration (Real Database)', () => {
  let token: string;
  let merchantId: string;

  beforeAll(async () => {
    await cleanDatabase();
    // Créer un merchant réel pour les tests
    const merchant = await prisma.merchant.create({
      data: {
        name: 'Test Merchant',
        email: 'test@merchant.com',
        phone: '123456789',
        address: 'Test Address'
      }
    });
    merchantId = merchant.id;

    const user = await prisma.user.create({
      data: {
        email: 'test@merchant.com',
        password: 'hashed_password',
        merchantId: merchant.id
      }
    });

    token = generateToken({ userId: user.id, merchantId: merchant.id, email: user.email } as any);
  });

  afterAll(async () => {
    await cleanDatabase();
    await prisma.$disconnect();
  });

  it('POST /api/products -> 201 (requires auth)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Real Product', price: 99.99, stock: 10 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    
    // Vérifier en DB
    const product = await prisma.product.findFirst({ where: { name: 'Real Product' } });
    expect(product).toBeDefined();
    expect(product?.price).toBe(99.99);
  });

  it('GET /api/products -> 200 (requires auth)', async () => {
    const res = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
