import { IsString, IsOptional, IsEmail } from 'class-validator';

export class CreateGuestbookDto {
  @IsString() nickname: string;
  @IsOptional() @IsEmail() email?: string;
  @IsString() content: string;
  @IsOptional() @IsString() avatar?: string;
}
