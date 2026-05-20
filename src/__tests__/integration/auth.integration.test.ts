import request from 'supertest';
import app from '../../app';
import { authService } from '../../services/authService';
import { generateToken } from '../../utils/jwt';

describe('Auth integration (mocked service)', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('POST /api/auth/register -> 201', async () => {
    jest.spyOn(authService, 'register').mockResolvedValue({
      success: true,
      message: 'Registration successful',
      data: {
        merchant: { id: 'm1', name: 'M' },
        user: { id: 'u1', email: 'a@b.com' },
        token: 'token',
      },
    } as any);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ merchantName: 'Merchant', email: 'a@b.com', password: 'password123', phone: '123456789', address: '12345 Test St' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/auth/login -> 200', async () => {
    jest.spyOn(authService, 'login').mockResolvedValue({
      success: true,
      message: 'Login successful',
      data: { token: 'token' },
    } as any);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@b.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
