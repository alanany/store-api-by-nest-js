import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm/repository/Repository.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Between } from 'typeorm';
import { Favorite } from 'src/favorites/entities/favorite.entity';
import { CartItem } from 'src/cart/entities/cart.entity';
import { MainCategory } from 'src/category/entities/category.entity';
import { SubCategory } from 'src/category/entities/sub.category.entity';
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,

    @InjectRepository(Favorite)
    private favoriteRepo: Repository<Favorite>,

    @InjectRepository(CartItem)
    private cartItemRepo: Repository<CartItem>,

    @InjectRepository(MainCategory)
    private mainCategoryRepo: Repository<MainCategory>,

    @InjectRepository(SubCategory)
    private subCategoryRepo: Repository<SubCategory>,
  ) {}

  async create(createProductDto: CreateProductDto, user: any) {
    const mainCategory = await this.mainCategoryRepo.findOneBy({
      id: createProductDto.categoryId,
    });

    if (!mainCategory) {
      throw new NotFoundException('Main Category Not Found');
    }

    const subCategory = await this.subCategoryRepo.findOne({
      where: { id: createProductDto.subCategoryId },
      relations: ['mainCategory'],
    });

    if (!subCategory) {
      throw new NotFoundException('Sub Category Not Found');
    }

    // حماية من الغلط
    if (subCategory.mainCategory.id !== mainCategory.id) {
      throw new BadRequestException(
        'Sub Category does not belong to this Main Category',
      );
    }

    const newProduct = this.productsRepository.create({
      title: createProductDto.title.toLowerCase(),
      price: createProductDto.price,
      user: { id: user.id },
      mainCategory,
      subCategory,
    });

    return this.productsRepository.save(newProduct);
  }

  async findAll(
    userId?: string,
    pageNumber?: number,
    reviewPerPage?: number,
    title?: string,
    min_price?: number,
    max_price?: number,
  ) {
    const filter = {
      ...(title ? { title: Like(`%${title}%`) } : {}),
      ...(min_price && max_price
        ? { price: Between(min_price, max_price) }
        : {}),
    };
    if (!reviewPerPage) reviewPerPage = 2;
    if (!pageNumber) pageNumber = 1;

    const products = await this.productsRepository.find({
      relations: ['user', 'reviews'],
      skip: (pageNumber - 1) * reviewPerPage,
      take: reviewPerPage,
      order: {
        createdAt: 'DESC',
      },
      where: filter,
    });
    if (!userId) {
      return products.map((p) => ({
        ...p,
        isFavorite: false,
        isCarted: false,
      }));
    }
    // 👤 Logged user
    const [favorites, cartItems] = await Promise.all([
      this.favoriteRepo.find({
        where: { userId },
        select: ['productId'],
      }),
      this.cartItemRepo.find({
        where: { userId },
        select: ['productId'],
      }),
    ]);

    const favoriteIds = new Set(favorites.map((f) => f.productId));
    const cartedIds = new Set(cartItems.map((c) => c.productId));

    return products.map((product) => ({
      ...product,
      isFavorite: favoriteIds.has(product.id),
      isCarted: cartedIds.has(product.id),
    }));
  }

  async findOne(id: number) {
    try {
      const product = await this.productsRepository.findOne({ where: { id } });
      if (!product) {
        throw new NotFoundException('User not found');
      }
      return product;
    } catch (error) {
      throw new InternalServerErrorException('Error Get Product from database');
    }
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    // 1. نبحث عن المنتج أولاً للتأكد من وجوده
    const product = await this.productsRepository.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException('هذا المنتج غير موجود');
    }

    // 2. نقوم بتحديث البيانات (باستخدام preload أو update)
    // preload ذكية جداً لأنها تدمج البيانات الجديدة مع القديمة
    const updatedProduct = await this.productsRepository.preload({
      id: id,
      ...updateProductDto,
    });
    // 2. التحقق إذا كان المنتج موجوداً (عشان نتجنب الـ undefined)
    if (!updatedProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    // 3. حفظ التغييرات
    return await this.productsRepository.save(updatedProduct);
  }

  async remove(id: number) {
    const product = await this.productsRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    await this.productsRepository.delete(id);
    return {
      message: 'Product deleted successfully',
    };
  }
}
