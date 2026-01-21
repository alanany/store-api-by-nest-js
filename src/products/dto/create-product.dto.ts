import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  MinLength,
  MaxLength,
  IsInt,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: 'العنوان مطلوب' })
  @MinLength(3, { message: 'العنوان يجب ألا يقل عن 3 أحرف' })
  @MaxLength(150)
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'الوصف مطلوب' })
  @MinLength(10, { message: 'الوصف يجب أن يكون مفصلاً (على الأقل 10 أحرف)' })
  description: string;

  @IsNumber({}, { message: 'السعر يجب أن يكون رقماً' })
  @IsNotEmpty({ message: 'السعر مطلوب' })
  @Min(0, { message: 'السعر لا يمكن أن يكون أقل من صفر' }) // 👈 شلنا الأقواس المتعرجة من حول الصفر
  price: number;

  @IsInt()
  categoryId: number;

  @IsInt()
  subCategoryId: number;
}
