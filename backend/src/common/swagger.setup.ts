import * as fs from 'fs';
import * as path from 'path';
import { INestApplication } from '@nestjs/common';

export async function swaggerSetup(app: INestApplication) {
  try {
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const config = new DocumentBuilder()
      .setTitle('Personal Digital Memory Garden API')
      .setDescription('私人数字生活馆 - API 文档')
      .setVersion('1.0')
      .addTag('moments', '动态管理')
      .addTag('comments', '评论管理')
      .addTag('likes', '点赞管理')
      .addTag('albums', '相册管理')
      .addTag('upload', '文件上传')
      .addTag('guestbook', '留言板')
      .addTag('timeline', '时光轴')
      .addTag('search', '搜索')
      .addTag('analytics', '数据分析')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  } catch {
    console.log('Swagger not available (skip)');
  }
}
