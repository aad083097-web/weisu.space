import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as path from 'path';
import express from 'express';
import { promises as fs } from 'fs';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { ThrottlerGuard } from '@nestjs/throttler';
import { SiteSettingsService } from './modules/site-settings/site-settings.service';
import { swaggerSetup } from './common/swagger.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Serve uploaded files as static assets
  const expressApp = app.getHttpAdapter().getInstance() as express.Express;
  const uploadsPath = process.env.UPLOADS_DIR
    ? process.env.UPLOADS_DIR
    : path.join('/www/wwwroot/personal-memory-garden/backend', 'uploads');

  // 确保上传目录存在
  await fs.mkdir(path.join(uploadsPath, 'images'), { recursive: true });
  await fs.mkdir(path.join(uploadsPath, 'thumbnails'), { recursive: true });
  await fs.mkdir(path.join(uploadsPath, 'videos'), { recursive: true });

  expressApp.use('/uploads', express.static(uploadsPath));

  // IP blocker middleware — check before any route
  const siteSettings = app.get(SiteSettingsService);
  expressApp.use(async (req, res, next) => {
    const ip = ((req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim())
      || req.ip || req.socket.remoteAddress || '';
    if (ip) {
      const blocked = await siteSettings.isIpBlocked(ip);
      if (blocked) {
        res.status(403).json({ success: false, message: '您的访问已被限制' });
        return;
      }
    }
    next();
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3004',
    credentials: true,
  });

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Global filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(new TransformInterceptor());

  // Swagger
  swaggerSetup(app);

  const port = process.env.PORT || 3003;
  await app.listen(port);
  console.log(`🚀 Backend running on http://localhost:${port}`);
  console.log(`📚 Swagger on http://localhost:${port}/api/docs`);
}

bootstrap();
