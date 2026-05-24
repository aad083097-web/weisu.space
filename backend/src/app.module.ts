import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { MomentsModule } from './modules/moments/moments.module';
import { CommentsModule } from './modules/comments/comments.module';
import { LikesModule } from './modules/likes/likes.module';
import { AlbumsModule } from './modules/albums/albums.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { UploadModule } from './modules/upload/upload.module';
import { GuestbookModule } from './modules/guestbook/guestbook.module';
import { TimelineModule } from './modules/timeline/timeline.module';
import { SearchModule } from './modules/search/search.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { SiteSettingsModule } from './modules/site-settings/site-settings.module';
import { GuestProfilesModule } from './modules/guest-profiles/guest-profiles.module';
import { IpBlockerMiddleware } from './common/middleware/ip-blocker.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 30,
    }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    MomentsModule,
    CommentsModule,
    LikesModule,
    AlbumsModule,
    UploadModule,
    GuestbookModule,
    TimelineModule,
    SearchModule,
    AnalyticsModule,
    GuestProfilesModule,
    SiteSettingsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(IpBlockerMiddleware).forRoutes('*');
  }
}
