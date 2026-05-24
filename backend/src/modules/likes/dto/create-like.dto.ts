import { IsString, IsOptional } from 'class-validator';

export class CreateLikeDto {
  @IsString() momentId: string;
  @IsOptional() @IsString() guestProfileId?: string;
}
