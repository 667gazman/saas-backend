import { PrismaClient } from '@prisma/client';
import { ConflictError, AuthError, NotFoundError } from '../utils/errors';
import { BaseService, ServiceDependencies } from './BaseService';
import { generateToken, verifyToken } from '../utils/jwt';
import { hashPassword, comparePassword } from '../utils/password';
import {
  RegisterInput,
  LoginInput,
  RegisterResponse,
  LoginResponse,
} from '../types/auth';
import { resetLoginAttempts, trackLoginAttempt } from '../middleware/auth';

/**
 * Type for transaction result
 */
interface RegisterTransactionResult {
  merchant: {
    id: string;
    name: string;
    email: string;
  };
  user: {
    id: string;
    email: string;
  };
}

/**
 * AuthService - handles authentication logic
 */
export class AuthService extends BaseService {
  constructor(dependencies: ServiceDependencies) {
    super(dependencies);
  }

  /**
   * Register a new merchant
   */
  async register(input: RegisterInput): Promise<RegisterResponse> {
    return this.measurePerformance('register', async () => {
      this.log('Starting registration', { email: input.email });

      // Check if email already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (existingUser) {
        this.logSecurity('Registration attempted with existing email', {
          email: input.email,
        });
        throw new ConflictError('Email already registered');
      }

      // Hash password
      const hashedPassword = await hashPassword(input.password);
      this.debug('Password hashed');

      // Create merchant and user in transaction
      const result = await this.transaction(async (tx) => {
        const merchant = await tx.merchant.create({
          data: {
            name: input.merchantName,
            email: input.email,
          },
        });

        const user = await tx.user.create({
          data: {
            email: input.email,
            password: hashedPassword,
            phone: input.phone,
            address: input.address,
            merchantId: merchant.id,
          },
        });

        return { merchant, user };
      });

      this.log('User registered successfully', {
        userId: result.user.id,
        merchantId: result.merchant.id,
      });

      // Generate token
      const token = generateToken({
        userId: result.user.id,
        merchantId: result.merchant.id,
        email: result.user.email,
      });

      return {
        success: true,
        message: 'Registration successful',
        data: {
          merchant: {
            id: result.merchant.id,
            name: result.merchant.name,
            email: result.merchant.email,
          },
          user: {
            id: result.user.id,
            email: result.user.email,
          },
          token,
        },
      };
    });
  }

  /**
   * Login user
   */
  async login(input: LoginInput): Promise<LoginResponse> {
    return this.measurePerformance('login', async () => {
      this.debug('Login attempt', { email: input.email });

      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: input.email },
        include: {
          merchant: true,
        },
      });

      if (!user) {
        this.logSecurity('Failed login attempt - user not found', {
          email: input.email,
        });
        trackLoginAttempt(input.email, false);
        throw new AuthError('Invalid email or password');
      }

      // Compare passwords
      const isPasswordValid = await comparePassword(
        input.password,
        user.password
      );

      if (!isPasswordValid) {
        this.logSecurity('Failed login attempt - invalid password', {
          email: input.email,
          userId: user.id,
        });
        trackLoginAttempt(input.email, false);
        throw new AuthError('Invalid email or password');
      }

      // Reset login attempts on successful login
      resetLoginAttempts(input.email);
      trackLoginAttempt(input.email, true);

      this.log('User logged in successfully', {
        userId: user.id,
        merchantId: user.merchant.id,
      });

      // Generate token
      const token = generateToken({
        userId: user.id,
        merchantId: user.merchant.id,
        email: user.email,
      });

      return {
        success: true,
        message: 'Login successful',
        data: {
          merchant: {
            id: user.merchant.id,
            name: user.merchant.name,
            email: user.merchant.email,
          },
          user: {
            id: user.id,
            email: user.email,
          },
          token,
        },
      };
    });
  }

  /**
   * Get current user info
   */
  async getCurrentUser(
    userId: string,
    merchantId: string
  ): Promise<{
    success: boolean;
    data: {
      user: {
        id: string;
        email: string;
      };
      merchant: {
        id: string;
        name: string;
      };
    };
  }> {
    return this.measurePerformance('getCurrentUser', async () => {
      this.debug('Fetching user data', { userId, merchantId });

      // Get user
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          merchant: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!user) {
        this.logSecurity('Attempted access for non-existent user', {
          userId,
          merchantId,
        });
        throw new NotFoundError('User');
      }

      // Verify tenant isolation
      if (user.merchant.id !== merchantId) {
        this.logSecurity('Cross-tenant access attempt', {
          userId,
          requestedMerchantId: merchantId,
          userMerchantId: user.merchant.id,
        });
        throw new NotFoundError('User');
      }

      this.log('User data retrieved', { userId });

      return {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
          },
          merchant: {
            id: user.merchant.id,
            name: user.merchant.name,
          },
        },
      };
    });
  }
}

// Export singleton instance
export const authService = new AuthService({
  prisma: new PrismaClient(),
});