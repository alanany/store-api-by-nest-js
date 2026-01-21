import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Exclude } from 'class-transformer';
import { Product } from 'src/products/entities/product.entity';
import { Review } from 'src/reviews/entities/review.entity';
import { CartItem } from 'src/cart/entities/cart.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  country_code: string;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  phone_number: string;

  @Column({ nullable: true })
  zoom_link: string;
  // مش هيرجع الباسورد ابدا مع الريسبونس
  @Exclude() // this is intercaptor built in remove password from response
  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'student', 'teacher'],
    default: 'student',
  })
  role: string;

  @Column({ default: 'UTC' })
  timezone: string;

  @Column({
    type: 'enum',
    enum: ['active', 'banned'],
    default: 'active',
  })
  status: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  hour_rate: number;

  @Column({ nullable: true })
  image: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ nullable: true })
  token: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: true })
  isActive: boolean;

    @OneToMany(() => CartItem, (cartItem) => cartItem.user)
  cartItems: CartItem[];

  @OneToMany(() => Product, (product) => product.user)
  products: Product[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];
  // 🔒 تشفير كلمة المرور (بديل لـ userSchema.pre('save'))
  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password && !this.password.startsWith('$2a$')) {
      // التأكد أنها ليست مشفرة بالفعل
      this.password = await bcrypt.hash(this.password, 10);
    }
  }
}
