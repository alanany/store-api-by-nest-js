import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Param,
  ValidationPipe,
  UsePipes,
  HttpCode,
  HttpStatus,
  Put,
  UseGuards,
  Delete,
  UseInterceptors,
  Res,
  UploadedFile,
} from '@nestjs/common';
import { AuthService } from '../auth.service';
import { CreateAuthDto } from '../dto/create-auth.dto';
import { LoginDto } from '../dto/login-auth.dto';
import { AuthGuard } from '../guards/auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decoratores/roles.decorator';
import { UserTypes } from 'src/utiles/user_types.enum';
import { UpdateAuthDto } from '../dto/update-auth.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadOptions } from 'src/uploads/multer.config';
import type { Response } from 'express';

@Controller('/users')
@UsePipes(ValidationPipe)
export class AuthWebController {
  constructor(private readonly authService: AuthService) {}

  // render login page
  @Get('/login')
  renderLoginPage(@Req() req, @Res() res) {
    res.render('auth/login');
  }

  // render register page
  @Get('/register')
  renderRegisterPage(@Req() req, @Res() res) {
    res.render('auth/register');
  }

  @Post('/register')
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  register(
    @Body() registerData: CreateAuthDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.authService.register(registerData, image);
  }

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto, @Res() res: Response) {
    try {
      console.log(loginDto, 'loginDto from web controller');
      const user = await this.authService.login(loginDto);

      // إرجاع البيانات مع الـ Response
      return res.status(HttpStatus.OK).json({
        success: true,
        message: 'تم تسجيل الدخول بنجاح',
        data: {
          token: user.token,
          email: user.email,
        },
      });
    } catch (error) {
      console.log(error?.message, 'error in auth web controller');

      // إرجاع رسالة الخطأ بشكل صحيح
      return res.status(HttpStatus.UNAUTHORIZED).json({
        success: false,
        message: error?.message || 'كلمة المرور أو البريد الإلكتروني غير صحيح',
      });
    }
  }

  @Get('/getUser')
  //للحماية بدل ما ناخد من اليوز اى دى وبكدا اى حد معاه الاى د يقدر يجيب بيانات  شخص اخر
  //ولذلك لابد من استخدام التوكن ونطلع منه الاى دى
  @HttpCode(HttpStatus.OK) // (@HttpCode(HttpStatus.OK).)
  @UseGuards(AuthGuard)
  //req راجع من الجارد
  getCurrentUser(@Req() req: any) {
    return this.authService.getCurrentUser(req['user'].id);
  }

  @Get()
  @HttpCode(HttpStatus.OK) // (@HttpCode(HttpStatus.OK).)
  @Roles(UserTypes.ADMIN, UserTypes.TEACHER) // 👈 المسموح لهم هم الـ admin فقط
  @UseGuards(AuthGuard, RolesGuard) // 👈 يجب وضع الـ AuthGuard أولاً ليجلب بيانات اليوزر
  getAllUsers() {
    return this.authService.getUsers();
  }

  @Put('/update_user')
  @UseGuards(AuthGuard) // 👈 يجب وضع الـ AuthGuard أولاً ليجلب بيانات اليوزر
  updateUser(@Req() req: any, @Body() updateData: UpdateAuthDto) {
    return this.authService.updateUser(req['user'].id, updateData);
  }

  @Delete('/:id')
  @Roles(UserTypes.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  deleteUser(@Param('id') id: number, @Req() req) {
    const currentAdminId = req.user.id; // الـ ID بتاع الأدمن اللي داخل دلوقتي
    return this.authService.deleteUser(id, currentAdminId);
  }
}
