import jwt from 'jsonwebtoken';
import { env } from '../env';
import { JwtPayload } from '../types';
import { Secret, SignOptions } from 'jsonwebtoken'; // Import types explicitly

export const generateToken = (payload: JwtPayload): string => {
  // Ensure payload and secret types are compatible with jsonwebtoken
  const options: SignOptions = { expiresIn: env.JWT_EXPIRE as any };
  return jwt.sign(payload, env.JWT_SECRET as Secret, options);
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