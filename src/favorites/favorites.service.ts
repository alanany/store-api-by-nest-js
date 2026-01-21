// favorites/favorites.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoriteRepo: Repository<Favorite>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  // ➕ إضافة
  async addToFavorites(userId: string, productId: number) {
    console.log(userId, productId);
    const product = await this.productRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('المنتج غير موجود');
    }

    const exists = await this.favoriteRepo.findOne({
      where: { userId, productId },
    });

    if (exists) {
      throw new BadRequestException('المنتج مضاف بالفعل للمفضلة');
    }

    const favorite = this.favoriteRepo.create({
      userId,
      productId,
    });

    return this.favoriteRepo.save(favorite);
  }

  // ❌ حذف
  async removeFromFavorites(userId: string, productId: number) {
    const result = await this.favoriteRepo.delete({ userId, productId });

    if (result.affected === 0) {
      throw new NotFoundException('المنتج غير موجود في المفضلة');
    }
    return { message: 'تم الحذف من المفضلة بنجاح' };
  }


  async getMyFavorites(
    userId: string,
    pageNumber: number,
    productPerPage: number,
  ) {
    if (!productPerPage) productPerPage = 2;
    if (!pageNumber) pageNumber = 1;

    const skip = (pageNumber - 1) * productPerPage;

    return this.favoriteRepo.find({
      skip,
      take: productPerPage,
      where: { userId },
      relations: ['product'],
      order: { createdAt: 'DESC' },
    });
  }
}
