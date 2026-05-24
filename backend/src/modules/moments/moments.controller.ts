import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { MomentsService } from './moments.service';
import { CreateMomentDto } from './dto/create-moment.dto';
import { UpdateMomentDto } from './dto/update-moment.dto';
import { GetMomentsDto } from './dto/get-moments.dto';

@Controller('moments')
export class MomentsController {
  constructor(private readonly momentsService: MomentsService) {}

  @Get()
  async findAll(@Query() query: GetMomentsDto) {
    return this.momentsService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.momentsService.findOne(id);
  }

  @Post()
  async create(@Body() dto: CreateMomentDto, @Req() req: any) {
    // req.user will be populated by auth guard when enabled
    const userId = req.user?.id || 'default';
    return this.momentsService.create(userId, dto);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateMomentDto) {
    return this.momentsService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.momentsService.remove(id);
  }
}
