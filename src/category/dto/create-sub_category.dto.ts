import {
  IsString,
  IsNotEmpty,
  IsInt,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateSubCategoryDto {
  @IsString({ message: 'اسم التصنيف الفرعي يجب أن يكون نصًا' })
  @IsNotEmpty({ message: 'اسم التصنيف الفرعي مطلوب' })
  @MinLength(2, { message: 'اسم التصنيف الفرعي يجب ألا يقل عن حرفين' })
  @MaxLength(50, { message: 'اسم التصنيف الفرعي يجب ألا يزيد عن 50 حرفًا' })
  name: string;

  @IsInt({ message: 'رقم التصنيف الرئيسي غير صحيح' })
  @IsNotEmpty({ message: 'التصنيف الرئيسي مطلوب' })
  mainCategoryId: number;
}
