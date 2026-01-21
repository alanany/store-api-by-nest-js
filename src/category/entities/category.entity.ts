import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { SubCategory } from './sub.category.entity';

@Entity('main_categories')
export class MainCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => SubCategory, (subCategory) => subCategory.mainCategory, {
    cascade: true,
  })
  subCategories: SubCategory[];
}
