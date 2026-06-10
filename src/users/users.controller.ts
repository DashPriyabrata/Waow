import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { createWriteStream } from 'fs';
import { mkdir } from 'fs/promises';
import { extname, join } from 'path';
import { pipeline } from 'stream/promises';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  getProfile(@Request() req) {
    return this.usersService.getProfile(req.user.userId);
  }

  @Patch('profile')
  updateProfile(@Request() req, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.userId, dto);
  }

  @Post('profile/image')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  async uploadProfileImage(@Request() req) {
    const file = await req.file();

    if (!file) {
      throw new BadRequestException({
        code: 'VALIDATION_ERR_BAD_REQUEST',
        message: 'Profile image is required',
      });
    }

    if (!file.mimetype?.startsWith('image/')) {
      throw new BadRequestException({
        code: 'VALIDATION_ERR_BAD_REQUEST',
        message: 'Only image files are allowed',
      });
    }

    const extension = extname(file.filename || '') || '.jpg';
    const safeFileName = `${req.user.userId}-${Date.now()}${extension}`;
    const uploadsDir = join(process.cwd(), 'uploads');
    const targetPath = join(uploadsDir, safeFileName);

    await mkdir(uploadsDir, { recursive: true });
    await pipeline(file.file, createWriteStream(targetPath));

    return this.usersService.updateProfileImage(
      req.user.userId,
      `/uploads/${safeFileName}`,
    );
  }
}
