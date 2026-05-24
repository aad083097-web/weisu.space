import { IsString, IsOptional } from 'class-validator';

export class CreateCommentDto {
  @IsString() momentId: string;
  @IsString() content: string;
  @IsOptional() @IsString() parentId?: string;
  @IsOptional() @IsString() guestProfileId?: string;
}
