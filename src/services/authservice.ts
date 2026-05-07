import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { ConflictError, AuthError, ValidationError } from '../utils/errors';

const prisma = new PrismaClient();

interface RegisterInput {
  merchantName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    merchant: {
      id: string;
      name: string;
      email: string;
    };
    user: {
      id: string;
      email: string;
    };
    token: string;
  };
}

export const authService = {
  // Register new merchant
  register: async (input: RegisterInput): Promise<AuthResponse> => {
    try {
      console.log('🔍 Register service called with:', input);

      // Vérifier que l'email n'existe pas
      const existingUser = await prisma.user.findUnique({
        where: { email: input.email },
      });

      console.log('📧 Existing user check:', existingUser);

      if (existingUser) {
        throw new ConflictError('Email already registered');
      }

      // Hasher le password
      const hashedPassword = await hashPassword(input.password);
      console.log('🔐 Password hashed');

      // Créer le merchant
      const merchant = await prisma.merchant.create({
        data: {
          name: input.merchantName,
          email: input.email,
          phone: input.phone,
          address: input.address,
        },
      });

      console.log('🏪 Merchant created:', merchant.id);

      // Créer l'utilisateur
      const user = await prisma.user.create({
        data: {
          email: input.email,
          password: hashedPassword,
          name: input.merchantName,
          merchantId: merchant.id,
        },
      });

      console.log('👤 User created:', user.id);

      // Générer token JWT
      const token = generateToken({
        userId: user.id,
        merchantId: merchant.id,
        email: user.email,
      });

      return {
        success: true,
        message: 'Registration successful',
        data: {
          merchant: {
            id: merchant.id,
            name: merchant.name,
            email: merchant.email,
          },
          user: {
            id: user.id,
            email: user.email,
          },
          token,
        },
      };
    } catch (error) {
      console.error('🚨 Register service detailed error:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: (error as any).code,
        meta: (error as any).meta,
        stack: error instanceof Error ? error.stack : undefined,
      });

      if (error instanceof ConflictError) {
        throw error;
      }

      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Registration failed');
    }
  },

  // Login user
  login: async (input: LoginInput): Promise<AuthResponse> => {
    try {
      console.log('🔍 Login service called with email:', input.email);

      // Chercher l'utilisateur
      const user = await prisma.user.findUnique({
        where: { email: input.email },
        include: { merchant: true },
      });

      console.log('👤 User found:', user ? user.id : 'not found');

      if (!user) {
        throw new AuthError('Invalid email or password');
      }

      // Vérifier le password
      const isPasswordValid = await comparePassword(
        input.password,
        user.password
      );

      console.log('🔐 Password valid:', isPasswordValid);

      if (!isPasswordValid) {
        throw new AuthError('Invalid email or password');
      }

      // Générer token JWT
      const token = generateToken({
        userId: user.id,
        merchantId: user.merchantId,
        email: user.email,
      });

      console.log('🎫 Token generated');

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
    } catch (error) {
      console.error('🚨 Login service error:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: (error as any).code,
        meta: (error as any).meta,
      });

      if (error instanceof AuthError) {
        throw error;
      }

      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Login failed');
    }
  },

  // Get current user
  getCurrentUser: async (userId: string, merchantId: string) => {
    try {
      console.log('🔍 Get user called:', { userId, merchantId });

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { merchant: true },
      });

      console.log('👤 User fetched:', user ? user.id : 'not found');

      if (!user || user.merchantId !== merchantId) {
        throw new AuthError('User not found');
      }

      return {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
          },
          merchant: {
            id: user.merchant.id,
            name: user.merchant.name,
            email: user.merchant.email,
            phone: user.merchant.phone,
            address: user.merchant.address,
          },
        },
      };
    } catch (error) {
      console.error('🚨 Get user error:', error);

      if (error instanceof AuthError) {
        throw error;
      }

      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Failed to get user');
    }
  },
};