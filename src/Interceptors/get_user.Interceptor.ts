import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class GetUserInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // 1. دالة لتنظيف بيانات اليوزر من الحقول الحساسة
        const cleanUser = (user: any) => {
          if (user && typeof user === 'object') {
            const {
              password,
              token,
              zoom_link,

              notes,
              role,
              timezone,
              status,
              hour_rate,

              createdAt,
              isActive,

              ...safeUser
            } = user;
            return safeUser;
          }
          return user;
        };

        // 2. دالة لمعالجة العنصر سواء كان منتجاً أو يوزراً
        const processData = (item: any) => {
          if (!item) return item;

          // إذا كان العنصر يحتوي على حقل user (مثل تفاصيل المنتج)
          if (item.user) {
            item.user = cleanUser(item.user);
          }
          // أما إذا كان العنصر هو اليوزر نفسه (مثل الملف الشخصي)
          else if (item.email || item.password) {
            return cleanUser(item);
          }

          return item;
        };

        // 3. التحقق هل البيانات مصفوفة (findAll) أم كائن واحد (findOne)
        if (Array.isArray(data)) {
          return data.map((item) => processData(item));
        } else {
          return processData(data);
        }
      }),
    );
  }
}
