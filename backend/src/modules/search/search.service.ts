import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(q: string, page: number, pageSize: number) {
    if (!q) return { success: true, data: { moments: [], albums: [], total: 0 } };

    const skip = (page - 1) * pageSize;
    const where = { content: { contains: q } };

    const [moments, total] = await Promise.all([
      this.prisma.moment.findMany({
        where,
        include: {
          user: { select: { id: true, username: true, nickname: true, avatar: true } },
          media: { take: 1 },
          _count: { select: { comments: true, likes: true } },
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.moment.count({ where }),
    ]);

    const albums = await this.prisma.album.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: 5,
    });

    return { success: true, data: { moments, albums, total } };
  }
}
