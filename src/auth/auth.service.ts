import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './jwt.config';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  generateTempToken(phoneNumber: string): string {
    const payload: JwtPayload = { phone_number: phoneNumber, isTemp: true };
    return this.jwtService.sign(payload, { expiresIn: '5m' });
  }

  generateAccessToken(userId: string): string {
    const payload: JwtPayload = { userId, isTemp: false };
    return this.jwtService.sign(payload, { expiresIn: '7d' });
  }
}
