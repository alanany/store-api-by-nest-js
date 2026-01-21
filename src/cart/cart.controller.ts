import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/create-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart.dto';
import { GetUserInterceptor } from 'src/Interceptors/get_user.Interceptor';
import { AuthGuard } from 'src/auth/guards/auth.guard';

@Controller('/api/v1/cart')
@UseInterceptors(GetUserInterceptor) // ✅ كدة هيشتغل على كل الـ Methods اللي جوا الكنترولر ده بس
@UsePipes(ValidationPipe)
export class CartController {
  constructor(private cartService: CartService) {}

  @Post()
  @UseGuards(AuthGuard)
  addToCart(@Req() req, @Body() dto: AddToCartDto) {
    const userId = req.user?.id || 'demo-user';
    return this.cartService.addToCart(userId, dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  getCart(@Req() req) {
    const userId = req.user?.id || 'demo-user';
    return this.cartService.getCart(userId);
  }

  @Patch(':itemId')
  @UseGuards(AuthGuard)
  updateQuantity(
    @Req() req,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    const userId = req.user?.id || 'demo-user';
    return this.cartService.updateQuantity(userId, itemId, dto);
  }

  @Delete(':itemId')
  @UseGuards(AuthGuard)
  removeItem(@Req() req, @Param('itemId') itemId: string) {
    const userId = req.user?.id || 'demo-user';
    return this.cartService.removeItem(userId, itemId);
  }

  @Delete()
  @UseGuards(AuthGuard)
  clearCart(@Req() req) {
    const userId = req.user?.id || 'demo-user';
    return this.cartService.clearCart(userId);
  }

  @Post('/checkout')
  @UseGuards(AuthGuard)
  checkout(@Req() req) {
    const userId = req.user?.id || 'demo-user';
    return this.cartService.checkout(userId);
  }
}
