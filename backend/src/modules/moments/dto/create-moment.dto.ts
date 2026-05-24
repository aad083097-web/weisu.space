import { IsString, IsOptional, IsBoolean, IsArray, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMomentMediaDto {
  @IsString() type: 'image' | 'video';
  @IsString() url: string;
  @IsOptional() @IsString() thumbnailUrl?: string;
  @IsOptional() @IsString() originalUrl?: string;
  @IsOptional() @IsNumber() width?: number;
  @IsOptional() @IsNumber() height?: number;
  @IsOptional() @IsNumber() duration?: number;
  @IsOptional() @IsNumber() size?: number;
  @IsOptional() @IsNumber() sortOrder?: number;
}

export class CreateMomentDto {
  @IsString() content: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() mood?: string;
  @IsOptional() @IsString() weather?: string;
  @IsOptional() @IsBoolean() isPinned?: boolean;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() allowComment?: boolean;
  @IsOptional() @IsBoolean() allowLike?: boolean;
  @IsOptional() @IsArray() @Type(() => CreateMomentMediaDto) media?: CreateMomentMediaDto[];
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  // Admin: custom publish time
  @IsOptional() @IsString() createdAt?: string;
}
