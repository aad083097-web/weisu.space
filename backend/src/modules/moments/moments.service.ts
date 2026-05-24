import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMomentDto } from './dto/create-moment.dto';
import { UpdateMomentDto } from './dto/update-moment.dto';
import { GetMomentsDto } from './dto/get-moments.dto';

/** 线程回复片段：每层携带 user/guestProfile + 下一层 replies（最多3层） */
const replyInclude = (depth = 3) => {
  const author = {
    user: { select: { id: true, username: true, nickname: true, avatar: true } },
    guestProfile: { select: { id: true, nickname: true, avatar: true } },
  };
  if (depth <= 0) return author;
  return {
    ...author,
    replies: {
      include: replyInclude(depth - 1),
      orderBy: { createdAt: 'asc' as const },
    },
  };
};

const momentInclude = {
  user: { select: { id: true, username: true, nickname: true, avatar: true } },
  media: { orderBy: { sortOrder: 'asc' as const } },
  tags: { include: { tag: true } },
  likes: {
    include: {
      user: { select: { id: true, username: true, nickname: true } },
      guestProfile: { select: { id: true, nickname: true, avatar: true } },
    },
  },
  _count: { select: { comments: true, likes: true } },
};

@Injectable()
export class MomentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetMomentsDto) {
    const { page = 1, pageSize = 10, userId, tag, isPinned, isFeatured, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (userId) where.userId = userId;
    if (typeof isPinned === 'boolean') where.isPinned = isPinned;
    if (typeof isFeatured === 'boolean') where.isFeatured = isFeatured;
    if (tag) where.tags = { some: { tag: { name: tag } } };

    const [list, total] = await Promise.all([
      this.prisma.moment.findMany({
        where,
        include: momentInclude,
        orderBy: [{ isPinned: 'desc' }, { [sortBy]: sortOrder }],
        skip,
        take: pageSize,
      }),
      this.prisma.moment.count({ where }),
    ]);

    return { list, page, pageSize, total };
  }

  async findOne(id: string) {
    const moment = await this.prisma.moment.findUnique({
      where: { id },
      include: {
        ...momentInclude,
        comments: {
          where: { parentId: null },
          include: replyInclude(3),
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!moment) throw new NotFoundException({ success: false, message: '动态不存在', errorCode: 'MOMENT_NOT_FOUND' });

    // Increment view count
    await this.prisma.moment.update({ where: { id }, data: { viewCount: { increment: 1 } } });

    return { success: true, data: moment };
  }

  async create(userId: string, dto: CreateMomentDto) {
    const { media, tags, createdAt, ...momentData } = dto;

    // Admin: custom publish time
    if (createdAt) {
      (momentData as any).createdAt = new Date(createdAt);
    }

    const moment = await this.prisma.moment.create({
      data: {
        ...momentData,
        userId,
        media: media ? { createMany: { data: media } } : undefined,
        tags: tags?.length
          ? {
              create: await Promise.all(
                tags.map(async (tagName) => {
                  const tag = await this.prisma.tag.upsert({
                    where: { name: tagName },
                    update: { useCount: { increment: 1 } },
                    create: { name: tagName },
                  });
                  return { tagId: tag.id };
                }),
              ),
            }
          : undefined,
      },
      include: momentInclude,
    });

    return { success: true, data: moment, message: '动态发布成功' };
  }

  async update(id: string, dto: UpdateMomentDto) {
    const { tags, createdAt, media, ...data } = dto;

    // Admin: override createdAt
    if (createdAt) {
      (data as any).createdAt = new Date(createdAt);
    }

    if (tags) {
      // Clear existing tags and set new ones
      await this.prisma.momentTag.deleteMany({ where: { momentId: id } });
      for (const tagName of tags) {
        const tag = await this.prisma.tag.upsert({
          where: { name: tagName },
          update: { useCount: { increment: 1 } },
          create: { name: tagName },
        });
        await this.prisma.momentTag.create({ data: { momentId: id, tagId: tag.id } });
      }
    }

    // Admin: replace media entirely
    if (media !== undefined) {
      await this.prisma.momentMedia.deleteMany({ where: { momentId: id } });
      if (media.length > 0) {
        await this.prisma.momentMedia.createMany({
          data: media.map((m, i) => ({ momentId: id, type: m.type, url: m.url, sortOrder: i })),
        });
      }
    }

    const moment = await this.prisma.moment.update({
      where: { id },
      data,
      include: momentInclude,
    });

    return { success: true, data: moment, message: '动态更新成功' };
  }

  async remove(id: string) {
    await this.prisma.moment.delete({ where: { id } });
    return { success: true, data: null, message: '动态删除成功' };
  }
}
