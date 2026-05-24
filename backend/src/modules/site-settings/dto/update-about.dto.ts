import { IsString, IsOptional } from 'class-validator';

export class UpdateAboutDto {
  @IsOptional() @IsString() avatar?: string;
  @IsOptional() @IsString() nickname?: string;
  @IsOptional() @IsString() signature?: string;
  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() birthday?: string;
  @IsOptional() @IsString() qq?: string;
  @IsOptional() @IsString() wechat?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() github?: string;
  @IsOptional() @IsString() twitter?: string;
  @IsOptional() @IsString() weibo?: string;
  @IsOptional() @IsString() website?: string;
}
