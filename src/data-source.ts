import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from './auth/entities/user.entity';
import { Product } from './products/entities/product.entity';
import { Review } from './reviews/entities/review.entity';
import { CartItem } from './cart/entities/cart.entity';
import { Order } from './orders/entities/order.entity';
import { OrderItem } from './orders/entities/order-item.entity';
import { Favorite } from './favorites/entities/favorite.entity';
import {  MainCategory } from './category/entities/category.entity';

import { SubCategory } from './category/entities/sub.category.entity';
dotenv.config(); // 👈 مهم جدًا لتحميل .env قبل ما نستخدم process.env

export const DataSourceOptions = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tast_nest',
  synchronize: false,
  // 🛑migrationsRun: true, // يفضل تخليها false هنا عشان الـ CLI ميعملش Run لوحده وأنت بتعمل Generate
  entities: [
    User,
    Product,
    Review,
    CartItem,
    Order,
    OrderItem,
    Favorite,
    MainCategory,
    SubCategory,
  ], // أو [__dirname + '/**/*.entity{.ts,.js}']
  migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
});
