import { Controller, Post, Delete, Body, Param } from '@nestjs/common';
import { LikesService } from './likes.service';
import { CreateLikeDto } from './dto/create-like.dto';

@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post()
  async create(@Body() dto: CreateLikeDto) {
    return this.likesService.toggle(dto.guestProfileId || '', dto.momentId);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.likesService.remove(id);
  }
}
