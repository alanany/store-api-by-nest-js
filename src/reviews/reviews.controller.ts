import {
  Controller,
  UseGuards,
  Get,
  Post,
  Req,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { GetUserInterceptor } from 'src/Interceptors/get_user.Interceptor';

@Controller('/api/v1/reviews')
@UseInterceptors(GetUserInterceptor) // ✅ كدة هيشتغل على كل الـ Methods اللي جوا الكنترولر ده بس
@UsePipes(ValidationPipe)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(AuthGuard) // 👈 يجب وضع الـ AuthGuard أولاً ليجلب بيانات اليوزر
  create(@Req() req: any, @Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.create(createReviewDto, req['user'].id);
  }

  @Get()
  findAll() {
    return this.reviewsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(+id,req['user'].id, updateReviewDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Req() req: any,@Param('id') id: string) {
    return this.reviewsService.remove(req['user'].id,+id);
  }
}
