import {
  Body,
  Controller,
  Post,
  Res,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { OtpService } from './otp/otp.service';
import { RequestOtpDto } from './dto/request-otp.dto';
import { TempJwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterDto, VerifyOtpDto } from './dto/verify-otp.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { FastifyReply } from 'fastify';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
    private readonly prisma: PrismaService,
  ) {}

  @ApiOperation({
    summary: 'Request OTP (Returns temporary JWT token in Header)',
  })
  @Post('otp/request')
  async requestOtp(
    @Body() dto: RequestOtpDto,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    await this.otpService.generateOtp(dto.phone_number);
    const tempToken = this.authService.generateTempToken(dto.phone_number);

    // Set token in header
    res.header('Authorization', `Bearer ${tempToken}`);

    return {};
  }

  @ApiBearerAuth()
  @Post('register')
  @UseGuards(TempJwtAuthGuard)
  async register(@Request() req, @Body() dto: RegisterDto) {
    const phoneNumber = req.user.phone_number;

    // Use transaction for multiple operations
    return this.prisma.$transaction(async (tx) => {
      // 1. Verify OTP
      await this.otpService.verifyOtp(phoneNumber, dto.otp_code, tx as any);

      // 2. Check if user already exists
      const existingUser = await tx.user.findUnique({
        where: { phone_number: phoneNumber },
      });
      if (existingUser) {
        throw new BadRequestException({
          code: 'AUTH_ERR_USER_EXISTS',
          message: 'User is already registered',
        });
      }

      // 3. Create user
      const user = await tx.user.create({
        data: {
          phone_number: phoneNumber,
          name: dto.name,
        },
      });

      // 4. Generate Access Token
      const accessToken = this.authService.generateAccessToken(user.id);

      return { token: accessToken };
    });
  }

  @ApiBearerAuth()
  @Post('login')
  @UseGuards(TempJwtAuthGuard)
  async login(@Request() req, @Body() dto: VerifyOtpDto) {
    const phoneNumber = req.user.phone_number;

    // Use transaction for multiple operations
    return this.prisma.$transaction(async (tx) => {
      // 1. Verify OTP
      await this.otpService.verifyOtp(phoneNumber, dto.otp_code, tx as any);

      // 2. Check if user exists
      const user = await tx.user.findUnique({
        where: { phone_number: phoneNumber },
      });
      if (!user) {
        throw new BadRequestException({
          code: 'AUTH_ERR_USER_NOT_FOUND',
          message: 'User is not registered',
        });
      }

      // 3. Generate Access Token
      const accessToken = this.authService.generateAccessToken(user.id);

      return { token: accessToken };
    });
  }
}
