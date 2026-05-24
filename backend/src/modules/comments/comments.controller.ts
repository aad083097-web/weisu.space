import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentQueryDto } from './dto/comment-query.dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  async findAll(@Query() query: CommentQueryDto) {
    return this.commentsService.findAll(query);
  }

  @Post()
  async create(@Body() dto: CreateCommentDto) {
    return this.commentsService.create(null, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.commentsService.remove(id);
  }
}
