import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCategoryDto {
  @IsString({ message: 'اسم التصنيف يجب أن يكون نصًا' })
  @IsNotEmpty({ message: 'اسم التصنيف مطلوب' })
  @MinLength(2, { message: 'اسم التصنيف يجب ألا يقل عن حرفين' })
  @MaxLength(50, { message: 'اسم التصنيف يجب ألا يزيد عن 50 حرفًا' })
  name: string;
}
