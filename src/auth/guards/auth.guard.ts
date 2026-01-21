/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    try {
      const [type, token] = request.headers.authorization.split(' ') ?? [];
      if (token && type === 'Bearer') {
        const hashUserData = await this.jwtService.verifyAsync(token, {
          secret: process.env.JWT_SECRET,
        });
        if (!hashUserData) {
          throw new UnauthorizedException('You are Unauthorized User  ');
        }
        request['user'] = hashUserData;
      } else {
        throw new UnauthorizedException('You are Unauthorized User ');
      }
    } catch (error) {
      throw new UnauthorizedException('You are Unauthorized User ');
    }

    return true;
  }
}
