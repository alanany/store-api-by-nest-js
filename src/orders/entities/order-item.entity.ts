import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';
// orders/entities/order-item.entity.ts
@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.items)
  order: Order;

  @Column()
  productId: number;

  @Column()
  productTitle: string; // حفظ الاسم وقت الشراء

  @Column('decimal')
  price: number; // حفظ السعر وقت الشراء

  @Column()
  quantity: number;
}
