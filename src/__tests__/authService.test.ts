import { AuthService } from '../services/authService';
import { ConflictError, AuthError } from '../utils/errors';

const mockPrisma: any = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  merchant: {
    create: jest.fn(),
  },
};

describe('AuthService', () => {
  const authService = new AuthService({ prisma: mockPrisma });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should throw ConflictError when registering with an existing email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', email: 'test@example.com' });

    await expect(
      authService.register({
        merchantName: 'Test Merchant',
        email: 'test@example.com',
        password: 'password123',
        phone: '1234567890',
        address: '123 Test St',
      })
    ).rejects.toBeInstanceOf(ConflictError);

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
  });

  it('should throw AuthError when logging in with a missing user', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(
      authService.login({
        email: 'unknown@example.com',
        password: 'password123',
      })
    ).rejects.toBeInstanceOf(AuthError);

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'unknown@example.com' }, include: { merchant: true } });
  });
});
