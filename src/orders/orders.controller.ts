import { Controller, Get, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { OrderService } from './orders.service';

@Controller('/api/v1/orders')
export class OrderController {
  constructor(private orderService: OrderService) {}

  @Post('/checkout')
  @UseGuards(AuthGuard)
  async checkout(@Req() req, @Body('paymentMethod') paymentMethod: string) {
    return await this.orderService.createOrder(
      req.user.id,
      paymentMethod || 'cash',
    );
  }

  @Get()
  @UseGuards(AuthGuard)
  async getMyOrders(@Req() req) {
    return await this.orderService.getMyOrders(req.user.id);
  }
}
