import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

const ABOUT_KEYS = [
  'about_avatar', 'about_nickname', 'about_signature', 'about_bio',
  'about_location', 'about_birthday',
  'about_qq', 'about_wechat', 'about_email',
  'about_github', 'about_twitter', 'about_weibo', 'about_website',
  'about_tags', 'about_quote', 'about_quote_author',
  'mood_today', 'mood_keyword', 'mood_last_heartbeat',
  'site_started_at',
] as const;

type AboutKey = typeof ABOUT_KEYS[number];

export interface AboutMilestone {
  id: string;
  date: string;
  title: string;
  description?: string;
}

@Injectable()
export class SiteSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAbout() {
    const rows = await this.prisma.siteSettings.findMany({
      where: { key: { in: [...ABOUT_KEYS] } },
    });

    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }

    // Parse JSON fields
    let tags: string[] = [];
    try { tags = JSON.parse(map['about_tags'] || '[]'); } catch {}

    return {
      success: true,
      data: {
        avatar: map['about_avatar'] || '',
        nickname: map['about_nickname'] || 'Suyu',
        signature: map['about_signature'] || '',
        bio: map['about_bio'] || '',
        location: map['about_location'] || '',
        birthday: map['about_birthday'] || '',
        qq: map['about_qq'] || '',
        wechat: map['about_wechat'] || '',
        email: map['about_email'] || '',
        github: map['about_github'] || '',
        twitter: map['about_twitter'] || '',
        weibo: map['about_weibo'] || '',
        website: map['about_website'] || '',
        tags,
        quote: map['about_quote'] || '',
        quoteAuthor: map['about_quote_author'] || '',
        moodToday: map['mood_today'] || '',
        moodKeyword: map['mood_keyword'] || '',
        moodLastHeartbeat: map['mood_last_heartbeat'] || '',
        siteStartedAt: map['site_started_at'] || '',
      },
    };
  }

  async updateAbout(data: Record<string, string>) {
    const ops = Object.entries(data)
      .filter(([, v]) => v !== undefined)
      .map(([key, value]) =>
        this.prisma.siteSettings.upsert({
          where: { key },
          update: { value },
          create: { key, value, description: `About page: ${key}` },
        }),
      );

    await Promise.all(ops);
    return this.getAbout();
  }

  // ========== About Timeline ==========
  async getAboutTimeline() {
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'about_timeline' } });
    const timeline: AboutMilestone[] = setting?.value ? JSON.parse(setting.value) : [];
    return { success: true, data: timeline };
  }

  async updateAboutTimeline(timeline: AboutMilestone[]) {
    await this.prisma.siteSettings.upsert({
      where: { key: 'about_timeline' },
      update: { value: JSON.stringify(timeline) },
      create: { key: 'about_timeline', value: JSON.stringify(timeline), description: 'About page timeline milestones' },
    });
    return this.getAboutTimeline();
  }

  // ========== Password ==========
  async changePassword(oldPassword: string, newPassword: string) {
    if (!newPassword || newPassword.length < 4) {
      throw new BadRequestException('\u65b0\u5bc6\u7801\u81f3\u5c114\u4f4d');
    }
    // Primary auth: User table (used by auth/login)
    const user = await this.prisma.user.findUnique({ where: { username: 'suyu' } });
    if (user) {
      const valid = await bcrypt.compare(oldPassword, user.password);
      if (!valid) throw new UnauthorizedException('\u65e7\u5bc6\u7801\u9519\u8bef');
    } else {
      const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'admin_password' } });
      if (setting?.value) {
        const valid = await bcrypt.compare(oldPassword, setting.value);
        if (!valid) throw new UnauthorizedException('\u65e7\u5bc6\u7801\u9519\u8bef');
      } else {
        if (oldPassword !== 'suyu2024') throw new UnauthorizedException('\u65e7\u5bc6\u7801\u9519\u8bef');
      }
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    // Update User table (primary) + site_settings (sync)
    if (user) {
      await this.prisma.user.update({ where: { username: 'suyu' }, data: { password: hashed } });
    }
    await this.prisma.siteSettings.upsert({
      where: { key: 'admin_password' },
      update: { value: hashed },
      create: { key: 'admin_password', value: hashed, description: '\u7ba1\u7406\u5458\u5bc6\u7801 (bcrypt)' },
    });
    return { success: true, message: '\u5bc6\u7801\u4fee\u6539\u6210\u529f' };
  }

  async verifyAdminPassword(password: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { username: 'suyu' } });
    if (user) {
      return bcrypt.compare(password, user.password);
    }
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'admin_password' } });
    if (!setting?.value) {
      return password === 'suyu2024';
    }
    return bcrypt.compare(password, setting.value);
  }

  // ========== IP Blocking ==========
  async getBlockedIps() {
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'blocked_ips' } });
    const list = setting?.value ? JSON.parse(setting.value) : [];
    return { success: true, data: list };
  }

  async blockIp(ip: string, reason?: string) {
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'blocked_ips' } });
    const list: any[] = setting?.value ? JSON.parse(setting.value) : [];
    if (!list.find((b: any) => b.ip === ip)) {
      list.push({ ip, reason: reason || '', blockedAt: new Date().toISOString() });
    }
    await this.prisma.siteSettings.upsert({
      where: { key: 'blocked_ips' },
      update: { value: JSON.stringify(list) },
      create: { key: 'blocked_ips', value: JSON.stringify(list), description: '\u88ab\u5c01\u7981\u7684 IP \u5217\u8868' },
    });
    return { success: true, data: list, message: `\u5df2\u5c01\u7981 IP: ${ip}` };
  }

  async unblockIp(ip: string) {
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'blocked_ips' } });
    const list: any[] = setting?.value ? JSON.parse(setting.value) : [];
    const filtered = list.filter((b: any) => b.ip !== ip);
    await this.prisma.siteSettings.upsert({
      where: { key: 'blocked_ips' },
      update: { value: JSON.stringify(filtered) },
      create: { key: 'blocked_ips', value: JSON.stringify(filtered) },
    });
    return { success: true, data: filtered, message: `\u5df2\u89e3\u5c01 IP: ${ip}` };
  }

  async isIpBlocked(ip: string): Promise<boolean> {
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'blocked_ips' } });
    if (!setting?.value) return false;
    const list: any[] = JSON.parse(setting.value);
    return list.some((b: any) => b.ip === ip);
  }

  // ========== Stats ==========
  async getStats() {
    const [totalMoments, totalComments, siteViews, startedSetting] = await Promise.all([
      this.prisma.moment.count(),
      this.prisma.comment.count(),
      this.prisma.siteView.aggregate({ _sum: { count: true } }),
      this.prisma.siteSettings.findUnique({ where: { key: 'site_started_at' } }),
    ]);

    const totalViews = siteViews._sum.count || 0;

    let daysRunning = 0;
    const startDate = startedSetting?.value;
    if (startDate) {
      daysRunning = Math.floor((Date.now() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
    }

    return {
      success: true,
      data: {
        totalMoments,
        totalComments,
        totalViews,
        daysRunning,
      },
    };
  }

  // ========== Music Playlist ==========
  async getMusicPlaylist() {
    const setting = await this.prisma.siteSettings.findUnique({ where: { key: 'music_playlist' } });
    const playlist = setting?.value ? JSON.parse(setting.value) : [];
    return { success: true, data: playlist };
  }

  async updateMusicPlaylist(playlist: { title: string; artist: string; url: string }[]) {
    await this.prisma.siteSettings.upsert({
      where: { key: 'music_playlist' },
      update: { value: JSON.stringify(playlist) },
      create: { key: 'music_playlist', value: JSON.stringify(playlist), description: '\u7f51\u7ad9\u80cc\u666f\u97f3\u4e50\u5217\u8868' },
    });
  }
}
