import { ConflictException, Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MainCategory } from './entities/category.entity';
import { Repository } from 'typeorm';
import { SubCategory } from './entities/sub.category.entity';
import { CreateSubCategoryDto } from './dto/create-sub_category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(MainCategory)
    private mainCategoryRepo: Repository<MainCategory>,
    @InjectRepository(SubCategory)
    private subCategoryRepo: Repository<SubCategory>,
  ) {}
  async createMainCategory(createCategoryDto: CreateCategoryDto) {
    const category = await this.mainCategoryRepo.findOneBy({
      name: createCategoryDto.name,
    });
    if (category) {
      throw new ConflictException('Category with this name already exists');
    }
    return await this.mainCategoryRepo.save(createCategoryDto);
  }

  async createSubCategory(createSubCategoryDto: CreateSubCategoryDto) {
    const subCategory = await this.subCategoryRepo.findOneBy({
      name: createSubCategoryDto.name,
    });
    if (subCategory) {
      throw new ConflictException('Category with this name already exists');
    }
    const category = await this.mainCategoryRepo.findOneBy({
      id: createSubCategoryDto.mainCategoryId,
    });
    if (!category) {
      throw new ConflictException(' Main Category Not Found');
    }

    return await this.subCategoryRepo.save(createSubCategoryDto);
  }

  getAllCategories() {
    return this.mainCategoryRepo.find({ relations: ['subCategories'] });
  }

  findOne(id: number) {
    return `This action returns a #${id} category`;
  }

  update(id: number, updateCategoryDto: UpdateCategoryDto) {
    return `This action updates a #${id} category`;
  }

  async removeMainCategory(id: number) {
    const category = await this.mainCategoryRepo.findOneBy({ id });
    if (!category) {
      throw new ConflictException(' Category Not Found');
    }
    return await this.mainCategoryRepo.delete(id);
  }

  async removeSubCategory(id: number) {
    const subCategory = await this.subCategoryRepo.findOneBy({ id });
    if (!subCategory) {
      throw new ConflictException(' Sub Category Not Found');
    }
    return await this.subCategoryRepo.delete(id);
  }
}
