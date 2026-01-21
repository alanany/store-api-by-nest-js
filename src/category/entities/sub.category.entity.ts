import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MainCategory } from './category.entity';

@Entity('sub_categories')
export class SubCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  mainCategoryId: number;

  @ManyToOne(() => MainCategory, (mainCategory) => mainCategory.subCategories)
  @JoinColumn({ name: 'mainCategoryId' })
  mainCategory: MainCategory;
}
