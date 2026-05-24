import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SiteSettingsService } from '../../modules/site-settings/site-settings.service';

@Injectable()
export class IpBlockerMiddleware implements NestMiddleware {
  constructor(private readonly siteSettings: SiteSettingsService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()
      || req.ip
      || req.socket.remoteAddress
      || '';

    if (!ip) return next();

    const blocked = await this.siteSettings.isIpBlocked(ip);
    if (blocked) {
      throw new ForbiddenException('您的访问已被限制');
    }

    next();
  }
}
