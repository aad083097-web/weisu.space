import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateGuestProfileDto {
  @IsString()
  @MaxLength(50)
  nickname: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatar?: string;
}
