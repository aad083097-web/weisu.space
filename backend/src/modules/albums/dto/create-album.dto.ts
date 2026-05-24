import { IsString, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class CreateAlbumDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsBoolean() isPublic?: boolean;
  @IsOptional() @IsNumber() sortOrder?: number;
}
