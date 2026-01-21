import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  ValidationPipe,
  UsePipes,
  HttpCode,
  UseInterceptors,
  HttpStatus,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decoratores/roles.decorator';
import { UserTypes } from 'src/utiles/user_types.enum';
import { GetUserInterceptor } from 'src/Interceptors/get_user.Interceptor';
import { OptionalAuthGuard } from 'src/auth/guards/optional.auth.guard';

@Controller('/api/v1/products')
@UseInterceptors(GetUserInterceptor) // ✅ كدة هيشتغل على كل الـ Methods اللي جوا الكنترولر ده بس
@UsePipes(ValidationPipe)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @HttpCode(HttpStatus.OK) // (@HttpCode(HttpStatus.OK).)
  @Roles(UserTypes.ADMIN, UserTypes.TEACHER) // 👈 المسموح لهم هم الـ admin فقط
  @UseGuards(AuthGuard, RolesGuard) // 👈 يجب وضع الـ AuthGuard أولاً ليجلب بيانات اليوزر
  create(@Req() req: any, @Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto, req.user);
  }

  @Get()
  //علشان التوكن اختيارى علشتن الزائر
  @UseGuards(OptionalAuthGuard)
  findAll(
    @Req() req: any,
    @Query('title') title: string,
    @Query('min_price') min_price: number,
    @Query('max_price') max_price: number,
    //, ParseIntPipe اجبارى لازم يرسل
    @Query('pageNumber', ParseIntPipe) pageNumber: number,
    @Query('productPerPage', ParseIntPipe) productPerPage: number,
  ) {
    console.log(title, 'title');
    return this.productsService.findAll(
      req.user?.id,
      pageNumber,
      productPerPage,
      title,
      min_price,
      max_price,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK) // (@HttpCode(HttpStatus.OK).)
  @Roles(UserTypes.ADMIN, UserTypes.TEACHER) // 👈 المسموح لهم هم الـ admin فقط
  @UseGuards(AuthGuard, RolesGuard)
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(+id, updateProductDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK) // (@HttpCode(HttpStatus.OK).)
  @Roles(UserTypes.ADMIN, UserTypes.TEACHER) // 👈 المسموح لهم هم الـ admin فقط
  @UseGuards(AuthGuard, RolesGuard)
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }
}
