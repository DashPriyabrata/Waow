import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone_number: true,
        name: true,
        profile_image: true,
        created_at: true,
      },
    });

    if (!user) {
      throw new NotFoundException({
        code: 'USER_ERR_NOT_FOUND',
        message: 'User profile not found',
      });
    }

    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    // Only updates fields provided in DTO (phone_number is not possible via DTO validation)
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: {
        id: true,
        phone_number: true,
        name: true,
        profile_image: true,
        created_at: true,
      },
    });
  }

  async updateProfileImage(userId: string, imagePath: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { profile_image: imagePath },
      select: {
        id: true,
        phone_number: true,
        name: true,
        profile_image: true,
        created_at: true,
      },
    });
  }
}
