import { IsOptional, IsNumber, IsString, IsBoolean, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class GetMomentsDto {
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) pageSize?: number = 10;
  @IsOptional() @IsString() userId?: string;
  @IsOptional() @IsString() tag?: string;
  @IsOptional() @IsBoolean() isPinned?: boolean;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() sortBy?: 'createdAt' | 'viewCount' = 'createdAt';
  @IsOptional() sortOrder?: 'asc' | 'desc' = 'desc';
}
