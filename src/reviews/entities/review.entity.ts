import { User } from 'src/auth/entities/user.entity';
import { Product } from 'src/products/entities/product.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('reviews') // اسم الجدول في قاعدة البيانات
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  comment: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  rate: number;

  @ManyToOne(() => User, (user) => user.reviews)
  user: User;
  // تسجيل وقت الإنشاء تلقائياً
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  // تحديث وقت التعديل تلقائياً عند أي تغيير
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  // الربط مع اليوزر
  @ManyToOne(() => Product, (product) => product.reviews)
  product: Product;

  // إضافة الحقل كـ Property لسهولة الوصول للـ ID مباشرة
}
