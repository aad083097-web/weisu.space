import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TimelineService {
  constructor(private readonly prisma: PrismaService) {}

  async getTimeline(year?: number) {
    const allMoments = await this.prisma.moment.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    const years = [...new Set(allMoments.map(m => m.createdAt.getFullYear()))].sort((a, b) => b - a);

    const targetYear = year || years[0];
    const moments = await this.prisma.moment.findMany({
      where: {
        createdAt: {
          gte: new Date(`${targetYear}-01-01`),
          lt: new Date(`${targetYear + 1}-01-01`),
        },
      },
      include: {
        media: { orderBy: { sortOrder: 'asc' as const }, take: 1 },
        tags: { include: { tag: true } },
        _count: { select: { comments: true, likes: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by month with explicit type
    const timeline: Array<{
      year: number;
      month: number;
      moments: typeof moments;
    }> = [];

    for (let m = 0; m < 12; m++) {
      const monthMoments = moments.filter(
        moment => new Date(moment.createdAt).getMonth() === m,
      );
      if (monthMoments.length) {
        timeline.push({ year: targetYear, month: m + 1, moments: monthMoments });
      }
    }

    return { success: true, data: { timeline, years } };
  }
}
