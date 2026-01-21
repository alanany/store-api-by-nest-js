import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from 'src/auth/auth.module';
import { Review } from 'src/reviews/entities/review.entity';
import { FavoritesModule } from 'src/favorites/favorites.module';
import { Favorite } from 'src/favorites/entities/favorite.entity';
import { CartItem } from 'src/cart/entities/cart.entity';
import { MainCategory } from 'src/category/entities/category.entity';
import { SubCategory } from 'src/category/entities/sub.category.entity';
import { CategoryModule } from 'src/category/category.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      Review,
      Favorite,
      CartItem,
      MainCategory,
      SubCategory,
    ]),
    AuthModule,
    FavoritesModule,
    CategoryModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
