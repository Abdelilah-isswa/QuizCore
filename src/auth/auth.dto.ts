import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { Role } from '../common/auth';

export class LoginDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(72) password: string;
}
export class RegisterDto extends LoginDto {
  @IsString() @IsNotEmpty() name: string;
  @IsEnum(Role) role: Role;
}
