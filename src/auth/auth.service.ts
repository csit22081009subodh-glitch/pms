import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { UserService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login-dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const email = createUserDto.email.toLowerCase();
    const existing = await this.userService.findByEmail(email);
    if (existing) throw new ConflictException('Email already exists');

    const defaultPassword = createUserDto.password || 'Default@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const user = await this.userService.create({
      ...createUserDto,
      email,
      password: hashedPassword,
      isDefaultPassword: true, // force first login password change
      user_role: createUserDto.user_role || 'USER',
    });

    const { password, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.userService.findByEmail(
      loginDto.email.toLowerCase(),
    );
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid)
      throw new UnauthorizedException('Invalid credentials');

    if (user.isDefaultPassword) {
      return {
        message: 'Password change required',
        userId: user.user_id,
        changePassword: true,
      };
    }

    // Normal login - generate JWT
    const payload = {
      sub: user.user_id,
      email: user.email,
      role: user.user_role,
    };
    const access_token = this.jwtService.sign(payload);

    const { password, ...userData } = user;
    return { access_token, user: userData };
  }

  async changePassword(dto: ChangePasswordDto) {
    const { userId, newPassword } = dto;
    if (!newPassword) throw new BadRequestException('Password cannot be empty');

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await this.userService.update(userId, {
      password: hashedPassword,
      isDefaultPassword: false, // mark as changed
    });

    const { password, ...userData } = updatedUser;
    return {
      message: 'Password changed successfully',
      user: userData,
    };
  }
}
