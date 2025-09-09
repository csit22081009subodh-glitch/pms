import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { MailerService } from '@nestjs-modules/mailer';

import { UserService } from 'src/user/user.service';
import { Role } from 'src/common/enums/user.role.enum';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { LoginDto } from './dto/login-dto';
import { User } from 'src/user/entities/user.entity';
import { UpdateUserDto } from 'src/user/dto/update-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly mailerService: MailerService,
  ) {}

  async registerUserByAdmin(admin: User, createUserDto: CreateUserDto) {
    // Check if email exists
    const existing = await this.userService.findByEmail(createUserDto.email);
    if (existing) throw new BadRequestException('Email already registered');

    // Generate token & expiry
    const token = randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 1);

    // Create user
    const user = await this.userService.create({
      ...createUserDto,
      password: null,
      isActive: false,
      passwordResetToken: token,
      passwordResetExpires: expires,
      created_by: admin,
      user_role: createUserDto.user_role || Role.USER,
    });

    // Send invite email
    await this.sendInviteEmail(user.email, token);

    return { message: 'User registered and invite email sent' };
  }

  private async sendInviteEmail(email: string, token: string) {
    const url = `https://frontend.com/auth/create-password?token=${token}`;

    await this.mailerService.sendMail({
      to: email,
      subject: 'You are invited - Set your password',
      template: 'invite', // no './'
      context: { url },
    });
  }

  async createPassword(updateUserDto: UpdateUserDto) {
    const { passwordResetToken, password } = updateUserDto;

    // Validate token exists
    if (!passwordResetToken) {
      throw new BadRequestException('Token is required');
    }

    // Find user by token
    const user =
      await this.userService.findByPasswordResetToken(passwordResetToken);
    if (
      !user ||
      !user.passwordResetExpires ||
      user.passwordResetExpires < new Date()
    ) {
      throw new BadRequestException('Token invalid or expired');
    }

    // Validate new password exists
    if (!password) {
      throw new BadRequestException('Password is required');
    }

    // Hash and update password
    user.password = await bcrypt.hash(password, 10);
    user.isActive = true;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    const updatedUser = await this.userService.update(user.user_id, user);

    // Remove password before returning
    const { password: _, ...result } = updatedUser;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.userService.findByEmail(loginDto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive)
      throw new ForbiddenException('Account not activated yet');

    const isMatch = await bcrypt.compare(
      loginDto.password,
      user.password || '',
    );
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const payload = {
      user_id: user.user_id,
      email: user.email,
      role: user.user_role,
    };

    // Sign token using JwtModule with the same secret
    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      user: {
        id: user.user_id,
        email: user.email,
        role: user.user_role,
      },
    };
  }
}
