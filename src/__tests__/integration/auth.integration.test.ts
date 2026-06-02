import request from 'supertest';
import app from '../../app';
import { prisma } from '../../prisma/client';
import { cleanDatabase } from '../../setup';

describe('Auth Integration (Real Database)', () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  it('POST /api/auth/register -> 201', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ 
        merchantName: 'New Merchant', 
        email: 'register@test.com', 
        password: 'password123', 
        phone: '123456789', 
        address: '123 Main St' 
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const user = await prisma.user.findUnique({ where: { email: 'register@test.com' } });
    expect(user).toBeDefined();
  });

  it('POST /api/auth/login -> 200', async () => {
    // Pré-créer un utilisateur via register
    await request(app).post('/api/auth/register').send({
      merchantName: 'Login Test', email: 'login@test.com', password: 'password123', phone: '987654321', address: 'Test'
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
