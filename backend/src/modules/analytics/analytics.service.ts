import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [
      totalMoments,
      totalPhotos,
      totalVideos,
      totalLikes,
      totalComments,
      siteViews,
    ] = await Promise.all([
      this.prisma.moment.count(),
      this.prisma.momentMedia.count({ where: { type: 'image' } }),
      this.prisma.momentMedia.count({ where: { type: 'video' } }),
      this.prisma.like.count(),
      this.prisma.comment.count(),
      this.prisma.siteView.aggregate({ _sum: { count: true } }),
    ]);

    // Mood trends
    const moodData = await this.prisma.moment.groupBy({
      by: ['mood'],
      _count: true,
      orderBy: { _count: { mood: 'desc' } },
    });
    const moodTrend = moodData
      .filter(m => m.mood)
      .map(m => ({ mood: m.mood!, count: m._count }));

    return {
      success: true,
      data: {
        totalMoments,
        totalPhotos,
        totalVideos,
        totalLikes,
        totalComments,
        totalViews: siteViews._sum.count || 0,
        visitorsToday: 0,
        moodTrend,
        monthlyStats: [],
      },
    };
  }

  /** 记录一次页面访问（按天去重最少逻辑：每天只需记录一次即可） */
  async recordView() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.siteView.upsert({
      where: { date: today },
      update: { count: { increment: 1 } },
      create: { date: today, count: 1 },
    });

    const total = await this.prisma.siteView.aggregate({
      _sum: { count: true },
    });

    return { success: true, data: { totalViews: total._sum.count || 0 } };
  }
}
