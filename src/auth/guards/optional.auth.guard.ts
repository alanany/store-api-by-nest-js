import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    // 🟢 Guest (مفيش توكن)
    if (!authHeader) {
      request.user = null;
      return true;
    }

    const [type, token] = authHeader.split(' ');

    // ❌ Header غلط
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid authorization header');
    }

    try {
      const user = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      request.user = user; // 👈 Logged in user
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
