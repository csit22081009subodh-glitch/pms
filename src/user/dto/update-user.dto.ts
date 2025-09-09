import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsStrongPassword,
  Matches,
  MinLength,
} from 'class-validator';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    description: 'Temporary token for password reset',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  passwordResetToken?: string | null;

  @ApiPropertyOptional({ description: 'User password', nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @IsStrongPassword()
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'password too weak',
  })
  password?: string;
}
