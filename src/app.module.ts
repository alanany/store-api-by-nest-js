import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BookingModule } from './booking/booking.module';
import { AuthModule } from './auth/auth.module';
import { TypeOrmConfigrationModule } from './type_orm_configration';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';
import { MailModule } from './mail/mail.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { FavoritesModule } from './favorites/favorites.module';
import { CategoryModule } from './category/category.module';

@Module({
  imports: [
    BookingModule,
    ProductsModule,
    AuthModule,

    MailModule,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    TypeOrmConfigrationModule,
    ReviewsModule,
    CartModule,
    OrdersModule,
    FavoritesModule,
    CategoryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
