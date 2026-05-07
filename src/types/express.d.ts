import { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      merchantId?: string;
      user?: {
        id: string;
        email: string;
        merchantId: string;
      };
    }
  }
}

export {};