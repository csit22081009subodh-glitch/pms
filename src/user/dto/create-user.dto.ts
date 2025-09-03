import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Role } from 'src/common/enums/user.role.enum';

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(16)
  first_name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(16)
  last_name: string;

  @ApiProperty({ example: 'valid_email@gmail.com' })
  @IsEmail()
  @MaxLength(255)
  @IsNotEmpty()
  email: string;

  @IsStrongPassword()
  password: string = 'defaultPassword@123';

  @ApiProperty({
    example: '+9779812345678',
    description:
      'Full phone number including country code (e.g. +9779812345678)',
  })
  @IsNotEmpty()
  @Matches(/^\+\d{7,15}$/, {
    message:
      'Phone number must include country code and be 7 to 15 digits long (e.g. +9779812345678)',
  })
  phoneNumber: string;

  @ApiProperty({ example: 'Associate' })
  @IsString()
  @IsNotEmpty()
  designation: string;

  @ApiProperty({ example: 'IT Department' })
  @IsString()
  @IsNotEmpty()
  department_name: string;

  @ApiProperty({ description: 'User role' })
  @IsOptional()
  user_role: Role;
}
