// favorites/favorites.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { FavoritesService } from './favorites.service';
import { AddFavoriteDto } from './dto/create-favorite.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';

@Controller('/api/v1/favorites')
@UseGuards(AuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post()
  add(@Req() req, @Body('productId') productId: number) {
    console.log(productId, req.user.id);
    return this.favoritesService.addToFavorites(req.user.id, productId);
  }

  @Delete()
  remove(@Req() req, @Body('productId') productId: number) {
    return this.favoritesService.removeFromFavorites(req.user.id, productId);
  }

  @Get()
  getMine(
    @Req() req,
    @Query('pageNumber', ParseIntPipe) pageNumber: number,
    @Query('productPerPage', ParseIntPipe) productPerPage: number,
  ) {
    return this.favoritesService.getMyFavorites(
      req.user.id,
      pageNumber,
      productPerPage,
    );
  }
}
