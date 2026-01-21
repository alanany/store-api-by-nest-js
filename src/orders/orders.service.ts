import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CartService } from 'src/cart/cart.service';
import { DataSource } from 'typeorm';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    private cartService: CartService,
    private dataSource: DataSource,
  ) {}

  async createOrder(userId: string, paymentMethod: string) {
    const cartItems = await this.cartService.checkout(userId);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let total = 0;
      const orderItems: any[] = []; // أو يفضل استخدام OrderItem[]

      for (const item of cartItems) {
        // 1. فحص المخزون
        if (item.product.stock < item.quantity) {
          throw new BadRequestException(
            `المنتج ${item.product.title} غير كافٍ`,
          );
        }

        // 2. حساب السعر وتجهيز العناصر
        total += Number(item.product.price) * item.quantity;
        orderItems.push({
          productId: item.product.id,
          productTitle: item.product.title,
          price: item.product.price,
          quantity: item.quantity,
        });

        // 3. تحديث المخزون
        item.product.stock -= item.quantity;
        await queryRunner.manager.save(item.product);
      }

      // 4. إنشاء سجل الطلب
      const order = queryRunner.manager.create(Order, {
        userId,
        totalPrice: total,
        paymentMethod,
        items: orderItems,
      });

      const savedOrder = await queryRunner.manager.save(order);

      // 5. تفريغ السلة
      await this.cartService.clearCart(userId);

      await queryRunner.commitTransaction();
      return savedOrder;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  // جلب طلبات المستخدم الحالي
  async getMyOrders(userId: string) {
    return this.orderRepo.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }
}
