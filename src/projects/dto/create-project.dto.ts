import {
  IsDate,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @IsNotEmpty()
  description: string;

  @IsDate()
  @IsNotEmpty()
  start_date: Date | null;

  @IsDate()
  @IsNotEmpty()
  end_date: Date | null;

  @IsString()
  project_roles: string[] | null;
}
