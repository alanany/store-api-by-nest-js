/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decoratores/roles.decorator';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtService: JwtService,
    private authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 👈 أضفنا Promise<boolean> هنا
    // 1. استخراج الأدوار المطلوبة
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // إذا لم يكن هناك أدوار محددة، اسمح بالمرور
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new ForbiddenException('No authorization header found');
    }

    const [type, token] = authHeader.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new ForbiddenException('Invalid token format');
    }

    // 2. التحقق من التوكن وجلب البيانات
    const hashUserData = await this.jwtService.verifyAsync(token, {
      secret: process.env.JWT_SECRET,
    });

    const user = await this.authService.getCurrentUser(hashUserData.id);

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    // 3. التحقق من تطابق الدور
    const isMatch = requiredRoles.includes(user.role);
    if (!isMatch ) {
      throw new ForbiddenException('You do not have the required role');
    }

    // إلحاق اليوزر بالـ request عشان لو احتجته في الـ Controller
    request.user = user;

    return true;
  }
}
