import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((data) => {
        // دالة معالجة البيانات (سواء مصفوفة أو كائن)

        // تنفيذ التنظيف على الداتا

        // --- توحيد شكل الـ Response النهائي ---
        return {
          success: true,
          statusCode: statusCode,
          //   message: 'Operation successful', // يمكنك تخصيصها لاحقاً
          data: data,
        };
      }),
    );
  }
}
