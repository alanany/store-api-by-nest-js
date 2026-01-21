import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 👈 مهم جدًا
    }),

    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      // الافضل تكون هنا false
      // وانشاء migration
      //npm run migration:generate -- src/migrations/adeleteorder
      //npm run migration:run
      synchronize: false,
      migrationsRun: true, // ده بيخلي الميجريشنز تشتغل أوتوماتيك أول ما السيرفر يقوم
      autoLoadEntities: true,
       // سيبها فاضية طالما فعلت autoLoadEntities
    }),
  ],
})
export class TypeOrmConfigrationModule {}
