import { User } from 'src/auth/entities/user.entity';
import { CartItem } from 'src/cart/entities/cart.entity';
import { MainCategory } from 'src/category/entities/category.entity';
import { SubCategory } from 'src/category/entities/sub.category.entity';
import { Review } from 'src/reviews/entities/review.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

@Entity('products') // اسم الجدول في قاعدة البيانات
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  title: string;
  @Column({ default: false })
  isCarted: boolean;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  // تسجيل وقت الإنشاء تلقائياً
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  // تحديث وقت التعديل تلقائياً عند أي تغيير
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  // الربط مع اليوزر
  @ManyToOne(() => User, (user) => user.products, {
    onDelete: 'CASCADE',
    // eager: true, // 👈 اجعلها true
  })
  user: User;

  @OneToMany(() => Review, (review) => review.product, { onDelete: 'CASCADE' })
  reviews: Review[];
  // إضافة الحقل كـ Property لسهولة الوصول للـ ID مباشرة
  @Column({ default: 0 })
  stock: number;

  @Column({ nullable: true })
  image: string;

  @OneToMany(() => CartItem, (cartItem) => cartItem.product)
  cartItems: CartItem[];

  @ManyToOne(() => MainCategory)
  mainCategory: MainCategory;

  @ManyToOne(() => SubCategory)
  subCategory: SubCategory;
}
