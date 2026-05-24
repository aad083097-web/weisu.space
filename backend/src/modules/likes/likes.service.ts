import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LikesService {
  constructor(private readonly prisma: PrismaService) {}

  async toggle(guestProfileId: string, momentId: string) {
    if (!guestProfileId) {
      throw new BadRequestException('请先设置昵称后再点赞');
    }
    const existing = await this.prisma.like.findUnique({
      where: { momentId_guestProfileId: { momentId, guestProfileId } },
    });

    if (existing) {
      await this.prisma.like.delete({ where: { id: existing.id } });
      return { success: true, data: { liked: false }, message: '已取消点赞' };
    }

    await this.prisma.like.create({ data: { momentId, guestProfileId } });
    return { success: true, data: { liked: true }, message: '点赞成功' };
  }

  async remove(id: string) {
    await this.prisma.like.delete({ where: { id } });
    return { success: true, data: null, message: '取消点赞' };
  }
}