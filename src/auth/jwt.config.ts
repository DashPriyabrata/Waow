import 'dotenv/config';

export const JWT_SECRET = process.env.JWT_SECRET || 'secretKey';

export interface JwtPayload {
  userId?: string;
  phone_number?: string;
  isTemp?: boolean;
}
