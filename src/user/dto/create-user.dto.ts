import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { role } from 'src/common/interfaces/users/user.role.interface';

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

  @ApiProperty({ example: 'StrongP@ss123' })
  @IsNotEmpty()
  @IsStrongPassword()
  password: string;

  @ApiProperty({ example: '+977', description: 'Country code in +CCC format' })
  @IsNotEmpty()
  @Matches(/^\+\d{1,3}$/, {
    message: 'Country code must be valid (e.g. +977)',
  })
  readonly countryCode: string;

  @ApiProperty({
    example: '9812345678',
    description: 'Local phone number without country code',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{6,12}$/, {
    message: 'Phone number must be 6 to 12 digits',
  })
  phone: string;

  @ApiProperty({ example: 'Associate' })
  @IsString()
  @IsNotEmpty()
  designation: string;

  @ApiProperty({ example: 'IT Department' })
  @IsString()
  @IsNotEmpty()
  department_name: string;

  @ApiProperty({ description: 'User role' })
  @IsNotEmpty()
  user_role: role;
}
