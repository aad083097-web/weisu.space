import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAlbumDto } from './dto/create-album.dto';
import { GetAlbumsDto } from './dto/get-albums.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class AlbumsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetAlbumsDto) {
    const { page = 1, pageSize = 10, isPublic } = query;
    const where: any = {};
    if (typeof isPublic === 'boolean') where.isPublic = isPublic;

    const [list, total] = await Promise.all([
      this.prisma.album.findMany({
        where,
        include: {
          user: { select: { id: true, username: true, nickname: true, avatar: true } },
          _count: { select: { media: true } },
          media: { orderBy: { sortOrder: 'asc' }, take: 1, select: { url: true, thumbnailUrl: true } },
        },
        orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.album.count({ where }),
    ]);

    // 无显式封面时，用第一张图片的缩略图或原图
    const listWithCover = list.map(a => ({
      ...a,
      coverUrl: a.coverUrl || a.media?.[0]?.thumbnailUrl || a.media?.[0]?.url || null,
      media: undefined,
    }));

    return { list: listWithCover, page, pageSize, total };
  }

  async findOne(id: string) {
    const album = await this.prisma.album.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true, nickname: true, avatar: true } },
        media: { orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!album) throw new NotFoundException('相册不存在');
    return album;
  }

  async create(userId: string, dto: CreateAlbumDto) {
    const album = await this.prisma.album.create({ data: { ...dto, userId } });
    return { success: true, data: album, message: '相册创建成功' };
  }

  async update(id: string, dto: Partial<CreateAlbumDto>) {
    const album = await this.prisma.album.update({
      where: { id },
      data: dto,
      include: {
        user: { select: { id: true, username: true, nickname: true, avatar: true } },
        _count: { select: { media: true } },
      },
    });
    return { success: true, data: album, message: '相册更新成功' };
  }

  async remove(id: string) {
    await this.prisma.album.delete({ where: { id } });
    return { success: true, data: null, message: '相册删除成功' };
  }

  async addMedia(albumId: string, urls: { url: string; thumbnailUrl?: string }[]) {
    const media = await Promise.all(
      urls.map((m, i) =>
        this.prisma.albumMedia.create({
          data: { albumId, url: m.url, thumbnailUrl: m.thumbnailUrl, sortOrder: i },
        }),
      ),
    );
    return { success: true, data: media, message: '图片已添加' };
  }

  async removeMedia(albumId: string, mediaId: string) {
    const item = await this.prisma.albumMedia.findFirst({ where: { id: mediaId, albumId } });
    if (!item) throw new NotFoundException('图片不存在');
    await this.prisma.albumMedia.delete({ where: { id: mediaId } });
    return { success: true, data: null, message: '图片已移除' };
  }

  /** 按月分组获取相册（仅公开，供前端展示） */
  async findGroupedByMonth() {
    const albums = await this.prisma.album.findMany({
      where: { isPublic: true },
      include: {
        user: { select: { id: true, username: true, nickname: true, avatar: true } },
        _count: { select: { media: true } },
        media: { orderBy: { sortOrder: 'asc' }, take: 1, select: { url: true, thumbnailUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 无显式封面时，用第一张缩略图
    const albumsWithCover = albums.map(a => ({
      ...a,
      coverUrl: a.coverUrl || a.media?.[0]?.thumbnailUrl || a.media?.[0]?.url || null,
      media: undefined,
    }));

    // 按月分组
    const groupsMap = new Map<string, typeof albumsWithCover>();
    for (const album of albumsWithCover) {
      const d = new Date(album.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!groupsMap.has(key)) groupsMap.set(key, []);
      groupsMap.get(key)!.push(album);
    }

    const groups = Array.from(groupsMap.entries())
      .map(([yearMonth, items]) => {
        const [y, m] = yearMonth.split('-');
        return {
          yearMonth,
          label: `${y}年${parseInt(m)}月`,
          albums: items,
          count: items.length,
        };
      })
      .sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));

    return { groups };
  }
}
