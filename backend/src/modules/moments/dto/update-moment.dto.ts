import { IsOptional, IsString, IsBoolean, IsArray, IsDateString } from 'class-validator';

export class UpdateMomentDto {
  @IsOptional() @IsString() content?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() mood?: string;
  @IsOptional() @IsString() weather?: string;
  @IsOptional() @IsBoolean() isPinned?: boolean;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() allowComment?: boolean;
  @IsOptional() @IsBoolean() allowLike?: boolean;
  @IsOptional() @IsArray() tags?: string[];
  // Admin: edit publish time
  @IsOptional() @IsString() createdAt?: string;
  // Admin: replace media
  @IsOptional() @IsArray() media?: { type: string; url: string }[];
}
