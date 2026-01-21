import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm/repository/Repository.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductsService } from 'src/products/products.service';
@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    private productService: ProductsService,
  ) {}

  async create(createReviewDto: CreateReviewDto, userId: number) {
    const { productId } = createReviewDto;
    console.log(createReviewDto, 'createReviewDto');
    console.log(userId, 'userID');
    const product = await this.productService.findOne(productId);
    if (!product) {
      throw new NotFoundException('product not found');
    }

    const newReviw = await this.reviewsRepository.create({
      ...createReviewDto,
      user: { id: userId },
      product: { id: productId },
    });

    return this.reviewsRepository.save(newReviw);
  }

  async findAll() {
    return this.reviewsRepository.find({ relations: ['user', 'product'] });
  }

  findOne(id: number) {
    return `This action returns a #${id} review`;
  }

  async update(id: number, userId: number, updateReviewDto: UpdateReviewDto) {
    // 1. نبحث عن المنتج أولاً للتأكد من وجوده
    console.log(id, 'reviewId');
    console.log(userId, 'userId');
    console.log(updateReviewDto, 'updateReviewDto');
    const review = await this.reviewsRepository.findOne({
      where: { id: id },
      relations: ['user'],
    });
    console.log(review, 'review');
    if (!review) {
      throw new NotFoundException('هذا التعليق  غير موجود');
    }
    if (review.user?.id !== userId) {
      throw new NotFoundException('ليس لديك صلاحية لتعديل التعليق    ');
    }

    // 2. نقوم بتحديث البيانات (باستخدام preload أو update)
    // preload ذكية جداً لأنها تدمج البيانات الجديدة مع القديمة
    const updatedReview = await this.reviewsRepository.preload({
      id: id,
      ...updateReviewDto,
    });
    // 2. التحقق إذا كان المنتج موجوداً (عشان نتجنب الـ undefined)
    if (!updatedReview) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    // 3. حفظ التغييرات
    return await this.reviewsRepository.save(updatedReview);
  }

  async remove(userId: number, id: number) {
    const review = await this.reviewsRepository.findOne({
      where: { id: id },
      relations: ['user'],
    });
    console.log(review, 'review');
    if (!review) {
      throw new NotFoundException('هذا التعليق  غير موجود');
    }
    if (review.user.id !== userId) {
      throw new NotFoundException('ليس لديك صلاحية لحذف  التعليق    ');
    }
    await this.reviewsRepository.delete(id);
    return {
      message: 'Review deleted successfully',
    };
  }
}
