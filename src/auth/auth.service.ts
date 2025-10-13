import { MailerService } from '@nestjs-modules/mailer';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

import dotenv from 'dotenv';
import { Role } from 'src/common/enums/user.role.enum';
import { CloudinaryService } from 'src/common/services/cloudinary.service';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { User } from 'src/user/entities/user.entity';
import { UserService } from 'src/user/user.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreatePasswordDto } from './dto/create-password.dto';
import { LoginDto } from './dto/login-dto';
import { th } from '@faker-js/faker';

dotenv.config();
const FRONTEND_URL = process.env.FRONTEND_URL;

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly mailerService: MailerService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async registerUserByAdmin(
    admin: User,
    createUserDto: CreateUserDto,
    profileImage: Express.Multer.File,
  ) {
    const existing = await this.userService.findByEmail(createUserDto.email);
    if (existing) throw new BadRequestException('Email already registered');
    const existingNumber = await this.userService.findByNumber(
      createUserDto.phone,
    );
    if (existingNumber)
      throw new BadRequestException('Phone number already registered');
    // console.log(profileImage, 'profileImagefrom authservice');

    if (!profileImage) {
      throw new BadRequestException('Profile picture is required');
    }
    // console.log(createUserDto.profileImage.path);
    const result = await this.cloudinaryService.uploadFile(profileImage, {
      folder: '',
      resource_type: 'image',
    });
    const imageUrl = result.secure_url;

    const token = randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 1);

    const userDelete = await this.userService.findByEmailWithDeleted(
      createUserDto.email,
    );

    if (userDelete) {
      throw new BadRequestException(
        'Cannot invite a deleted user enter new email or resotre the user',
      );
    }

    const user = await this.userService.create({
      ...createUserDto,
      password: null,
      isActive: false,
      passwordResetToken: token,
      passwordResetExpires: expires,
      user_role: createUserDto.user_role || Role.USER,
      profileImage: imageUrl,
      created_by: admin,
    });

    await this.sendInviteEmail(user.email, token);

    return { message: 'User registered and invite email sent' };
  }

  private async sendInviteEmail(email: string, token: string) {
    const url = `${FRONTEND_URL}/create-password?token=${token}`;

    await this.mailerService.sendMail({
      to: email,
      subject: 'You are invited - Set your password',
      template: 'invite', // no './'
      context: { url },
    });
  }

  async createPassword(createPasswordDto: CreatePasswordDto) {
    const { passwordResetToken, password } = createPasswordDto;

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

    return updatedUser;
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
      first_name: user.first_name,
      last_name: user.last_name,
    };

    // Sign token using JwtModule with the same secret
    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      user: {
        ...payload,
        id: payload.user_id,
      },
    };
  }
  //reset password
  async resetPassword(token: string, newPassword: string) {
    const user = await this.userService.findByPasswordResetToken(token);

    if (
      !user ||
      !user.passwordResetExpires ||
      user.passwordResetExpires < new Date()
    ) {
      throw new BadRequestException('Token invalid or expired');
    }

    // Hash new password
    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    // Update user in DB
    const updatedUser = await this.userService.update(user.user_id, user);

    // Exclude password from response
    return updatedUser;
  }

  //forgot password
  async forgotPassword(email: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) throw new BadRequestException('No user found with this email');

    const token = randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 1);

    user.passwordResetToken = token;
    user.passwordResetExpires = expires;
    await this.userService.update(user.user_id, user);

    // send email
    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Password Reset',
      template: './reset-password',
      context: {
        url: `http://localhost:5173/create-password?token=${token}`,
      },
    });

    return { message: 'Password reset email sent' };
  }

  //change password
  async changePassword(changePasswordDto: ChangePasswordDto) {
    const user = await this.userService.findById(changePasswordDto.userId);
    // console.log(user);
    const isMatch = await bcrypt.compare(
      changePasswordDto.password,
      user.password || '',
    );
    if (!isMatch)
      throw new BadRequestException('Current password is incorrect');

    user.password = await bcrypt.hash(changePasswordDto.newPassword, 10);

    return this.userService.update(user.user_id, user);
  }

  //logout
  logout(userId: string) {
    console.log(userId);
    return { message: 'User logged out successfully' };
  }

  //for restoring user
  async restoreUser(email: string) {
    const user = await this.userService.findByEmailWithDeleted(email);
    if (!user) throw new BadRequestException('No user found with this email');
    if (!user.deletedAt) throw new BadRequestException('User is not deleted');
    await this.userService.restore(user.user_id);
    return { message: 'User restored successfully' };
  }
}
