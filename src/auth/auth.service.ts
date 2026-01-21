import {
  ConflictException,
  InternalServerErrorException,
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { Repository } from 'typeorm/repository/Repository.js';
import { User } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { LoginDto } from './dto/login-auth.dto';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { unlinkSync } from 'fs';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { MailService } from 'src/mail/mail.service';
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(
    createAuthDto: CreateAuthDto,
    imageProfile?: Express.Multer.File,
  ) {
    console.log(imageProfile, 'imageProfile');
    const { email } = createAuthDto;

    // 1. التأكد أن الإيميل مش موجود قبل كدة
    const userExists = await this.usersRepository.findOne({ where: { email } });
    if (userExists) {
      throw new ConflictException('Email already exists');
    }

    try {
      // 2. إنشاء الـ Entity
      const newUser = this.usersRepository.create(createAuthDto);

      // إضافة صورة البروفايل لو موجودة
      if (imageProfile) {
        newUser.image = imageProfile.filename;
      }

      // 3. الحفظ (سيتم التشفير تلقائياً عبر @BeforeInsert)
      const savedUser = await this.usersRepository.save(newUser);
      // ⬇️ احفظ الصورة بعد نجاح التسجيل فقط
      let ext: string; // declare outside

      if (imageProfile) {
        ext = imageProfile.mimetype.split('/')[1];

        const baseUploadDir = path.join(process.cwd(), 'temp_files', 'uploads');
        const userDir = path.join(baseUploadDir, 'users', String(savedUser.id));

        if (!fs.existsSync(userDir)) {
          fs.mkdirSync(userDir, { recursive: true });
        }

        const filePath = path.join(userDir, `profile-${randomUUID()}.${ext}`);
        /*

✅ الحل الاحترافي (Production حقيقي)
القاعدة الذهبية

❌ لا Disk
❌ لا fs
✅ Memory
✅ WebP حجمها اقل نوع الصوره ويتم تحويلها 
✅ Cloud ( S3 / Cloudinary) الرفع على سيرفر خرجى مثل امازون كلاود او كلاودنرى

*/
        await fs.promises.writeFile(filePath, imageProfile.buffer);
        const webPath = filePath.replace(/\\/g, '/');
        savedUser.image = webPath;
        await this.usersRepository.save(savedUser);
      }
      return this.sanitizeUser(savedUser);
    } catch (error) {
      console.error('Registration Error:', error);
      throw new InternalServerErrorException('Error registering new user');
    }
  }

 async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // البحث عن المستخدم
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user) {
        throw new UnauthorizedException('البريد الإلكتروني غير صحيح');
    }

    // مقارنة كلمة المرور
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new UnauthorizedException('كلمة المرور غير صحيحة');
    }

    // توليد الـ Token
    const access_token = await this.createToken(user);
    user.token = access_token;
    
    // تحديث الـ Token في قاعدة البيانات
    await this.usersRepository.update(user.id, { token: access_token });
    
    // إرسال البريد الترحيبي
    //await this.mailService.sendTestEmail(user);

    return this.sanitizeUser(user);
}
  private sanitizeUser(user: User) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getCurrentUser(id: number) {
    console.log(id, 'id');
    try {
      const user = await this.usersRepository.findOne({ where: { id } });
      if (!user) {
        throw new NotFoundException('User not found');
      }
    return this.sanitizeUser(user);
    } catch (error) {
      throw new InternalServerErrorException('Error Get user from database');
    }
  }
  async getUsers() {
    try {
      const users = await this.usersRepository.find();
      return users.map(user => this.sanitizeUser(user));
    } catch (error) {
      throw new InternalServerErrorException('Error Get users from database');
    }
  }

  async updateUser(id: number, updateAuthDto: UpdateAuthDto) {
    try {
      // 1. البحث عن اليوزر
      const user = await this.usersRepository.findOne({ where: { id } });

      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      // 2. دمج البيانات الجديدة فوق الكائن القديم
      // ده بيضمن إن الحقول اللي مبعتناهاش في الـ DTO تفضل زي ما هي في الـ user
      Object.assign(user, updateAuthDto);

      // 3. حفظ التعديلات
      const savedUser = await this.usersRepository.save(user);

      return this.sanitizeUser(savedUser);
    } catch (error) {
      // لو الخطأ أصلاً NotFoundException طلعه زي ما هو متخليهوش يتحول لـ InternalServerError
      if (error instanceof NotFoundException) {
        throw error;
      }

      console.error('Update Error:', error); // مهم ليك عشان تعرف المشكلة فين
      throw new InternalServerErrorException('Error updating user data');
    }
  }

  async deleteUser(id: number, currentAdminId: number) {
    // 1. المنع: هل بيحاول يمسح نفسه؟
    if (id === currentAdminId) {
      throw new BadRequestException('لا يمكنك حذف حسابك الشخصي بنفسك');
    }
    const result = await this.usersRepository.delete(id);
    console.log(result.affected, 'result');
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return {
      message: 'User deleted successfully',
    };
  }

  private async createToken(user: User) {
    const payload = { id: user.id, name: user.name };
    return this.jwtService.signAsync(payload);
  }
}
