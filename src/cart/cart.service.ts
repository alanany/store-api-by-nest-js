import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart.entity';
import { AddToCartDto } from './dto/create-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart.dto';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}
  async addToCart(userId: string, dto: AddToCartDto): Promise<CartItem> {
    // تحقق من وجود المنتج
    const product = await this.productRepo.findOne({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('المنتج غير موجود');
    }

    // تحقق من المخزون (بدون تقليله)
    if (product.stock < dto.quantity) {
      throw new BadRequestException('الكمية المطلوبة غير متوفرة في المخزون');
    }

    // تحقق إذا المنتج موجود في السلة
    const existingItem = await this.cartRepo.findOne({
      where: { userId, productId: dto.productId },
      relations: ['product'],
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + dto.quantity;

      if (product.stock < newQuantity) {
        throw new BadRequestException('الكمية الإجمالية تتجاوز المخزون المتاح');
      }

      existingItem.quantity = newQuantity;
      return this.cartRepo.save(existingItem);
    }

    // أضف منتج جديد
    const cartItem = this.cartRepo.create({
      userId,
      productId: dto.productId,
      quantity: dto.quantity,
    });

    return this.cartRepo.save(cartItem);
  }

  async getCart(userId: string) {
    const items = await this.cartRepo.find({
      where: { userId },
      relations: ['product'],
    });

    const total = items.reduce((sum, item) => {
      return sum + Number(item.product.price) * item.quantity;
    }, 0);

    const formattedItems = items.map((item) => ({
      cartId: item.id,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        name: item.product.title,
        price: item.product.price,
        image: item.product.image,
        stock: item.product.stock,
      },
      subtotal: (Number(item.product.price) * item.quantity).toFixed(2),
    }));

    return {
      items: formattedItems,
      total: total.toFixed(2),
      itemCount: items.length,
    };
  }

  async updateQuantity(
    userId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartItem> {
    const item = await this.cartRepo.findOne({
      where: { id: itemId, userId },
      relations: ['product'],
    });

    if (!item) {
      throw new NotFoundException('المنتج غير موجود في السلة');
    }

    // تحقق من المخزون (بدون تعديله)
    if (item.product.stock < dto.quantity) {
      throw new BadRequestException('الكمية المطلوبة غير متوفرة في المخزون');
    }

    item.quantity = dto.quantity;
    return this.cartRepo.save(item);
  }

  async removeItem(userId: string, itemId: string): Promise<void> {
    console.log(userId, itemId, 'userId, itemId');
    const result = await this.cartRepo.delete({ id: itemId, userId });
    console.log(result, 'result');
    if (result.affected === 0) {
      throw new NotFoundException('المنتج غير موجود في السلة');
    }
  }

  async clearCart(userId: string): Promise<void> {
    await this.cartRepo.delete({ userId });
  }

  // دالة checkout - تقليل المخزون عند الدفع فقط
  async checkout(userId: string) {
    const items = await this.cartRepo.find({
      where: { userId },
      relations: ['product'],
    });

    if (items.length === 0) {
      throw new BadRequestException('السلة فارغة');
    }

    // تحقق من المخزون لكل المنتجات قبل الدفع
    for (const item of items) {
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `عذراً، المنتج "${item.product.title}" متوفر منه ${item.product.stock} فقط`,
        );
      }
    }

    // // قلل المخزون بعد التأكد إن كل المنتجات متاحة
    // for (const item of items) {
    //   item.product.stock -= item.quantity;
    //   await this.productRepo.save(item.product);
    // }

    // // امسح السلة بعد إتمام الشراء
    // await this.cartRepo.delete({ userId });

    return items;
  }
}
