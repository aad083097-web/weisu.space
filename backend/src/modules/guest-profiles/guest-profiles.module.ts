import { Module } from '@nestjs/common';
import { GuestProfilesController } from './guest-profiles.controller';
import { GuestProfilesService } from './guest-profiles.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GuestProfilesController],
  providers: [GuestProfilesService],
  exports: [GuestProfilesService],
})
export class GuestProfilesModule {}