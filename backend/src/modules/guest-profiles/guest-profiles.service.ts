import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGuestProfileDto } from './dto/create-guest-profile.dto';

@Injectable()
export class GuestProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: CreateGuestProfileDto, ip?: string) {
    // 创建或更新访客身份
    const profile = await this.prisma.guestProfile.create({
      data: {
        nickname: dto.nickname,
        avatar: dto.avatar || null,
        ipAddress: ip || null,
      },
    });
    return { guestId: profile.id, nickname: profile.nickname, avatar: profile.avatar };
  }

  async findById(id: string) {
    const profile = await this.prisma.guestProfile.findUnique({ where: { id } });
    if (!profile) throw new BadRequestException('访客身份不存在');
    return profile;
  }

  async update(id: string, dto: CreateGuestProfileDto) {
    const profile = await this.prisma.guestProfile.update({
      where: { id },
      data: {
        nickname: dto.nickname,
        avatar: dto.avatar || null,
      },
    });
    return profile;
  }
}