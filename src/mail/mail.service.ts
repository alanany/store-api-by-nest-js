/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { User } from 'src/auth/entities/user.entity';
const nodemailer = require('nodemailer');
@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendWelcomeEmail(user: User) {
    try {
      await this.mailerService.sendMail({
        from: 'hello@demomailtrap.co',
        to: user.email,
        subject: 'Welcome to the app',
        html: `<h1>Welcome, ${user.name}!</h1>
             <p>Thank you for logging in.</p>`,
      });
    } catch (error) {
      console.error('Email Sending Error:', error);
      throw new InternalServerErrorException('Error sending welcome email');
    }
  }
  async sendTestEmail(user: User) {
    try {
      const mailOptions = {
        from: process.env.MAIL_FROM || 'alanany@demomailtrap.co', // نفس الإيميل الذي سجلت به في auth
        to: user.email,
        subject: 'Welcome to the alanany App',
        text: `السلام عليكم  ${user.name}, welcome to our application!`,
      };

      await this.mailerService.sendMail(mailOptions);
    } catch (error) {
      console.error('Email Sending Error:', error);
      throw new InternalServerErrorException('Error sending welcome email');
    }
  }
}
