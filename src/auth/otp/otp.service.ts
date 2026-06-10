import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OtpService {
  constructor(private readonly prisma: PrismaService) {}

  async generateOtp(phoneNumber: string): Promise<string> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    // Check request limits (max 3 per hour)
    const recentRequests = await this.prisma.otpVerification.count({
      where: {
        phone_number: phoneNumber,
        created_at: { gte: oneHourAgo },
      },
    });

    if (recentRequests >= 3) {
      throw new BadRequestException({
        code: 'OTP_ERR_MAX_REQUEST',
        message: 'Max OTP request exceeded, Please try again next 1 hour',
      });
    }

    // Generate fake OTP (e.g. 123456).
    // This to be replaced with real OTP generation logic (e.g. using OTP library or external service)
    const otpCode = '123456';
    const expiresAt = new Date(Date.now() + 60 * 1000); // 1 minute from now

    await this.prisma.otpVerification.create({
      data: {
        phone_number: phoneNumber,
        otp_code: otpCode,
        expires_at: expiresAt,
      },
    });

    console.log(`[OTP] phone_number=${phoneNumber} otp_code=${otpCode}`);

    return otpCode;
  }

  async verifyOtp(
    phoneNumber: string,
    otpCode: string,
    prismaInstance = this.prisma,
  ) {
    // Find the latest OTP request for this phone number
    const otpRecord = await prismaInstance.otpVerification.findFirst({
      where: { phone_number: phoneNumber },
      orderBy: { created_at: 'desc' },
    });

    if (!otpRecord) {
      throw new BadRequestException({
        code: 'OTP_ERR_INVALID',
        message: 'No OTP requested for this phone number',
      });
    }

    if (otpRecord.is_verified) {
      throw new BadRequestException({
        code: 'OTP_ERR_ALREADY_VERIFIED',
        message: 'This OTP has already been verified',
      });
    }

    // Check if expired
    if (new Date() > otpRecord.expires_at) {
      throw new BadRequestException({
        code: 'OTP_ERR_EXPIRED',
        message: 'OTP has expired',
      });
    }

    // Check max attempts
    if (otpRecord.attempts >= 3) {
      throw new BadRequestException({
        code: 'OTP_ERR_MAX_ATTEMPT',
        message: 'Wrong OTP attempted exceeded, Please request new OTP instead',
      });
    }

    // Check if OTP is correct
    if (otpRecord.otp_code !== otpCode) {
      // Increment attempt counter
      await prismaInstance.otpVerification.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });

      // If this was the 3rd attempt, and it failed, throw max attempt error immediately
      if (otpRecord.attempts + 1 >= 3) {
        throw new BadRequestException({
          code: 'OTP_ERR_MAX_ATTEMPT',
          message:
            'Wrong OTP attempted exceeded, Please request new OTP instead',
        });
      }

      throw new BadRequestException({
        code: 'OTP_ERR_INVALID',
        message: 'Invalid OTP code',
      });
    }

    // Mark as verified
    await prismaInstance.otpVerification.update({
      where: { id: otpRecord.id },
      data: { is_verified: true },
    });

    return true;
  }
}
