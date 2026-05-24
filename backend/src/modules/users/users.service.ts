import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, username: true, nickname: true, avatar: true,
        bio: true, createdAt: true,
        _count: { select: { moments: true, albums: true } },
      },
    });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }
}
