import { Module } from '@nestjs/common';
import { OrderService } from './orders.service';
import { OrderController } from './orders.controller';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { User } from 'src/auth/entities/user.entity';
import { CartItem } from 'src/cart/entities/cart.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartModule } from 'src/cart/cart.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, User, CartItem]),
    CartModule,
  ],

  controllers: [OrderController],
  providers: [OrderService],
})
export class OrdersModule {}
