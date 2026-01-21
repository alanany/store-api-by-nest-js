import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MailService } from './mail.service';

@Module({
  providers: [MailService],
  exports: [MailService],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 👈 مهم جدًا
    }),
    MailerModule.forRoot({
      transport: {
        host:  process.env.STAMP_HOST,
        port:  Number(process.env.STAMP_PORT),
        secure: false,
        auth: {
          user: process.env.STAMP_USER,
          pass:  process.env.STAMP_PASS,
        },
      },
     
    }),
  ],
})
export class MailModule {}
