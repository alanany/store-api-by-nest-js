import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { TransformInterceptor } from './Interceptors/transform.interceptor';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
async function bootstrap() {
  // إنشاء التطبيق باستخدام NestExpressApplication لدعم القوالب والملفات الثابتة  من اكسبريس
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

 // السطر التالي يخبر Nest بالخروج من dist ثم الدخول لمجلد views
  app.setBaseViewsDir(join(__dirname, '..', 'views')); 
  app.setViewEngine('ejs');

  // استخدام الفايديشن على مستوى التطبيق كامل
  //whitelist: true  معناها انه لو بعت حقل مش موجود فى البوست مان يتجاهله
  //forbidNonWhitelisted: true يطلع ايرور لو انتا بعت شى مش موجود
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 👈 تحذف أي حقل غير معرف في الـ DTO
      forbidNonWhitelisted: true, // 👈 تعطي خطأ إذا حاول اليوزر بعث حقول إضافية
      transform: true, // 👈 تحول الـ Object لنوع الـ DTO فعلياً
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  // لازم الفليدشن الى فوق قبل اى شي
  await app.listen(process.env.PORT ?? 3000);
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
