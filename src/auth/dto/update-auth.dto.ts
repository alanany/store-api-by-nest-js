import { IsString, IsOptional, IsUrl } from 'class-validator';

export class UpdateAuthDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  phone_number?: string;

  @IsString()
  @IsOptional()
  country_code?: string;

  @IsString()
  @IsOptional()
  timezone?: string;

  @IsUrl({}, { message: 'Please enter a valid Zoom link' })
  @IsOptional()
  zoom_link?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  image?: string;
}
