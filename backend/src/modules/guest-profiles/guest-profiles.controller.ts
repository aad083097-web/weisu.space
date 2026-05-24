import { Controller, Post, Body, Req } from '@nestjs/common';
import { Request } from 'express';
import { GuestProfilesService } from './guest-profiles.service';
import { CreateGuestProfileDto } from './dto/create-guest-profile.dto';

@Controller('guest-profiles')
export class GuestProfilesController {
  constructor(private readonly guestProfilesService: GuestProfilesService) {}

  @Post('register')
  async register(@Body() dto: CreateGuestProfileDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.ip || req.socket.remoteAddress;
    return this.guestProfilesService.register(dto, ip);
  }
}