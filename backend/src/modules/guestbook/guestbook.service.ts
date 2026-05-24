import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGuestbookDto } from './dto/create-guestbook.dto';

@Injectable()
export class GuestbookService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number, pageSize: number) {
    const [list, total] = await Promise.all([
      this.prisma.guestbook.findMany({
        where: { isPublic: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.guestbook.count({ where: { isPublic: true } }),
    ]);
    return { list, page, pageSize, total };
  }

  async create(dto: CreateGuestbookDto) {
    const entry = await this.prisma.guestbook.create({ data: dto });
    return { success: true, data: entry, message: '留言成功 🎉' };
  }
}
