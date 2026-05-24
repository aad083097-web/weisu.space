import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Req } from '@nestjs/common';
import { AlbumsService } from './albums.service';
import { CreateAlbumDto } from './dto/create-album.dto';
import { GetAlbumsDto } from './dto/get-albums.dto';

@Controller('albums')
export class AlbumsController {
  constructor(private readonly albumsService: AlbumsService) {}

  @Get('grouped')
  async findGroupedByMonth() {
    return this.albumsService.findGroupedByMonth();
  }

  @Get()
  async findAll(@Query() query: GetAlbumsDto) {
    return this.albumsService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.albumsService.findOne(id);
  }

  @Post()
  async create(@Body() dto: CreateAlbumDto, @Req() req: any) {
    const userId = req.user?.id || 'default';
    return this.albumsService.create(userId, dto);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: Partial<CreateAlbumDto>) {
    return this.albumsService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.albumsService.remove(id);
  }

  @Post(':id/media')
  async addMedia(@Param('id') id: string, @Body() body: { urls: { url: string; thumbnailUrl?: string }[] }) {
    return this.albumsService.addMedia(id, body.urls);
  }

  @Delete(':id/media/:mediaId')
  async removeMedia(@Param('id') id: string, @Param('mediaId') mediaId: string) {
    return this.albumsService.removeMedia(id, mediaId);
  }
}
