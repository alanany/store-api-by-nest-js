import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
  MinLength,
  IsNumber,
  IsUrl,
  MaxLength,
} from 'class-validator';

export class CreateAuthDto {
  @IsEmail({}, { message: 'Please enter a valid email' })
  @IsNotEmpty({ message: 'Email is required' })
  @MinLength(5, { message: 'Email must be between 5 and 255 characters' })
  @MaxLength(255, { message: 'Email must be between 5 and 255 characters' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Minimum password length is 6 characters' })
  password: string;

  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsOptional()
  gender: string;

  @IsString()
  @IsOptional()
  phone_number: string;

  @IsString()
  @IsOptional()
  country_code: string;

  @IsEnum(['admin', 'student', 'teacher'], {
    message: 'Role must be admin, student, or teacher',
  })
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  timezone: string;

  @IsNumber({}, { message: 'Hour rate must be a number' })
  @IsOptional()
  hour_rate?: number;

  @IsUrl({}, { message: 'Please enter a valid Zoom link' })
  @IsOptional()
  zoom_link?: string;

  @IsString()
  @IsOptional()
  notes: string;

  @IsString()
  @IsOptional()
  image: string;
}
