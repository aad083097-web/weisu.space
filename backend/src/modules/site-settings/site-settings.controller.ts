import { Controller, Get, Patch, Post, Delete, Body, Param, Req, UsePipes, ValidationPipe } from '@nestjs/common';
import { SiteSettingsService } from './site-settings.service';

@Controller('site-settings')
export class SiteSettingsController {
  constructor(private readonly service: SiteSettingsService) {}

  @Get('about')
  async getAbout() {
    return this.service.getAbout();
  }

  @Patch('about')
  @UsePipes(new ValidationPipe({ whitelist: false, forbidNonWhitelisted: false }))
  async updateAbout(@Body() body: any) {
    // Accept both DTO-style fields (nickname → about_nickname) and raw DB keys (about_tags)
    const data: Record<string, string> = {};
    const keyMap: Record<string, string> = {
      avatar: 'about_avatar',
      nickname: 'about_nickname',
      signature: 'about_signature',
      bio: 'about_bio',
      location: 'about_location',
      birthday: 'about_birthday',
      qq: 'about_qq',
      wechat: 'about_wechat',
      email: 'about_email',
      github: 'about_github',
      twitter: 'about_twitter',
      weibo: 'about_weibo',
      website: 'about_website',
      tags: 'about_tags',
      quote: 'about_quote',
      quoteAuthor: 'about_quote_author',
      moodToday: 'mood_today',
      moodKeyword: 'mood_keyword',
      moodLastHeartbeat: 'mood_last_heartbeat',
      siteStartedAt: 'site_started_at',
    };

    // First, map fields via DTO names
    for (const [field, dbKey] of Object.entries(keyMap)) {
      if (body[field] !== undefined) {
        data[dbKey] = String(body[field]);
      }
    }

    // Also support raw DB key names (e.g. about_tags directly)
    const rawKeys = Object.values(keyMap);
    for (const key of Object.keys(body)) {
      if (rawKeys.includes(key) && data[key] === undefined) {
        data[key] = String(body[key]);
      }
    }

    return this.service.updateAbout(data);
  }

  // ========== About Timeline ==========
  @Get('about-timeline')
  async getAboutTimeline() {
    return this.service.getAboutTimeline();
  }

  @Patch('about-timeline')
  @UsePipes(new ValidationPipe({ whitelist: false, forbidNonWhitelisted: false }))
  async updateAboutTimeline(@Body() body: { timeline: { id: string; date: string; title: string; description?: string }[] }) {
    return this.service.updateAboutTimeline(body.timeline);
  }

  // ========== Password ==========
  @Patch('password')
  @UsePipes(new ValidationPipe({ whitelist: false, forbidNonWhitelisted: false }))
  async changePassword(@Body() body: { oldPassword: string; newPassword: string }) {
    return this.service.changePassword(body.oldPassword, body.newPassword);
  }

  // ========== IP Blocking ==========
  @Get('blocked-ips')
  async getBlockedIps() {
    return this.service.getBlockedIps();
  }

  @Post('blocked-ips')
  async blockIp(@Body() body: { ip: string; reason?: string }) {
    return this.service.blockIp(body.ip, body.reason);
  }

  @Delete('blocked-ips/:ip')
  async unblockIp(@Param('ip') ip: string) {
    return this.service.unblockIp(ip);
  }

  @Get('my-ip')
  async getMyIp(@Req() req: any) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()
      || req.ip || req.socket?.remoteAddress || '';
    return { ip };
  }

  // ========== Stats ==========
  @Get('stats')
  async getStats() {
    return this.service.getStats();
  }

  // ========== Music Playlist ==========
  @Get('music')
  async getMusic() {
    return this.service.getMusicPlaylist();
  }

  @Patch('music')
  @UsePipes(new ValidationPipe({ whitelist: false, forbidNonWhitelisted: false }))
  async updateMusic(@Body() body: { playlist: { title: string; artist: string; url: string }[] }) {
    await this.service.updateMusicPlaylist(body.playlist);
    return this.service.getMusicPlaylist();
  }
}
