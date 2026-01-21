import { IsNotEmpty, IsString, Min, Max, IsInt, IsOptional } from 'class-validator';

export class CreateReviewDto {
  @IsNotEmpty({ message: 'التعليق لا يمكن أن يكون فارغاً' })
  @IsString()
  comment: string;

  @IsNotEmpty({ message: 'التقييم بالنجوم مطلوب' })
  @IsInt()
  @Min(1, { message: 'أقل تقييم هو 1' })
  @Max(5, { message: 'أعلى تقييم هو 5' })
  rate: number;

  @IsNotEmpty()
  @IsInt() // أو IsNumber() حسب نوع الـ ID عندك
  productId: number;

  
 
  @IsOptional()
  description?: string;
}