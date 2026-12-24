import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClassDto {
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsString() description?: string;
}
export class UpdateClassDto extends PartialType(CreateClassDto) {}
export class InviteDto { @IsEmail() email: string; }
export class RespondDto { @IsBoolean() accept: boolean; }
