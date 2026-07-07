import { ConflictException, Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { UserDocument } from '../../common/database/schemas/user.schema';
import { User } from '../../common/database/schemas/user.schema';
import type { RegisterDto, LoginDto } from './dtos/auth.dtos';
import { RecaptchaService } from './recaptcha.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private readonly recaptchaService: RecaptchaService,
  ) {}

  async register(dto: RegisterDto) {
    const recaptchaValid = await this.recaptchaService.verifyToken(dto.recaptchaToken);
    if (!recaptchaValid) {
      throw new BadRequestException('Xác thực reCAPTCHA thất bại. Vui lòng thử lại.');
    }

    const existing = await this.userModel.findOne({ email: dto.email.toLowerCase() }).exec();
    if (existing) {
      throw new ConflictException('Email đã được sử dụng');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = new this.userModel({
      email: dto.email.toLowerCase(),
      passwordHash,
      name: dto.name,
      creditBalance: 10, // 10 free credits
      role: 'user',
    });

    await user.save();
    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const recaptchaValid = await this.recaptchaService.verifyToken(dto.recaptchaToken);
    if (!recaptchaValid) {
      throw new BadRequestException('Xác thực reCAPTCHA thất bại. Vui lòng thử lại.');
    }

    const user = await this.userModel.findOne({ email: dto.email.toLowerCase() }).exec();
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }


  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const user = await this.userModel.findById(payload.sub).exec();
      
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Người dùng không tồn tại hoặc đã bị khóa');
      }

      const tokens = this.generateTokens(user);

      return {
        user: this.sanitizeUser(user),
        ...tokens,
      };
    } catch (_err) {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn');
    }
  }

  private generateTokens(user: UserDocument) {
    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    
    // Access token (expires in 15m)
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    
    // Refresh token (expires in 7d)
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return { accessToken, refreshToken };
  }

  private sanitizeUser(user: UserDocument) {
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      creditBalance: user.creditBalance,
      role: user.role,
      planId: user.planId?.toString(),
    };
  }
}
