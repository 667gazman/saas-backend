import jwt from 'jsonwebtoken';
import { env } from '../env';
import { JwtPayload } from '../types';

export const generateToken = (payload: JwtPayload): string => {
  // cast to any to avoid TypeScript mismatches with jsonwebtoken types
  return jwt.sign(payload as any, env.JWT_SECRET as any, { expiresIn: env.JWT_EXPIRE } as any);
};

export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export const decodeToken = (token: string): JwtPayload | null => {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
};