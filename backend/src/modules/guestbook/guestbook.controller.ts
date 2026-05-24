import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { GuestbookService } from './guestbook.service';
import { CreateGuestbookDto } from './dto/create-guestbook.dto';

@Controller('guestbook')
export class GuestbookController {
  constructor(private readonly guestbookService: GuestbookService) {}

  @Get()
  async findAll(@Query('page') page = 1, @Query('pageSize') pageSize = 10) {
    return this.guestbookService.findAll(+page, +pageSize);
  }

  @Post()
  async create(@Body() dto: CreateGuestbookDto) {
    return this.guestbookService.create(dto);
  }
}
