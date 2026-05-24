import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentQueryDto } from './dto/comment-query.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string | null, dto: CreateCommentDto) {
    const data: any = {
      content: dto.content,
      momentId: dto.momentId,
      parentId: dto.parentId || null,
    };
    if (dto.guestProfileId) {
      data.guestProfileId = dto.guestProfileId;
    } else {
      data.userId = userId || 'visitor';
    }
    const comment = await this.prisma.comment.create({
      data,
      include: {
        user: { select: { id: true, username: true, nickname: true, avatar: true } },
        guestProfile: { select: { id: true, nickname: true, avatar: true, ipAddress: true } },
      },
    });
    return { success: true, data: comment, message: '评论成功' };
  }

  /** Admin: list comments with moment preview */
  async findAll(query: CommentQueryDto) {
    const { momentId, page = 1, pageSize = 30 } = query;
    const skip = (+page - 1) * +pageSize;

    const where: any = {};
    if (momentId) where.momentId = momentId;

    const [list, total] = await Promise.all([
      this.prisma.comment.findMany({
        where,
        include: {
          moment: { select: { id: true, content: true } },
          user: { select: { id: true, nickname: true, avatar: true } },
          guestProfile: { select: { id: true, nickname: true, avatar: true, ipAddress: true } },
          parent: { select: { id: true, content: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: +pageSize,
      }),
      this.prisma.comment.count({ where }),
    ]);

    return { list, page: +page, pageSize: +pageSize, total };
  }

  async remove(id: string) {
    await this.prisma.comment.delete({ where: { id } });
    return { success: true, data: null, message: '评论已删除' };
  }
}
