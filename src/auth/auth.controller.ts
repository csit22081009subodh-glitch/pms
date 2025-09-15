import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from 'src/common/enums/user.role.enum';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { UpdateUserDto } from 'src/user/dto/update-user.dto';
import { User } from 'src/user/entities/user.entity';
import { AuthService } from './auth.service';
import { GetUser } from './decorators/getuser.decorator';
import { Roles } from './decorators/roles.decorators';
import { LoginDto } from './dto/login-dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { ForgetPasswordDto } from './dto/forget-password.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  async registerUser(
    @GetUser() admin: User,
    @Body() createUserDto: CreateUserDto,
  ) {
    return this.authService.registerUserByAdmin(admin, createUserDto);
  }

  @Post('create-password')
  async createPassword(@Body() updateuserdto: UpdateUserDto) {
    return this.authService.createPassword(updateuserdto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('logout')
  async logout(@Req() req) {
    const userId = req.user.user_id; // Extract user ID from JWT payload
    return this.authService.logout(userId);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() forgetpassworddto: ForgetPasswordDto) {
    return this.authService.forgotPassword(forgetpassworddto.email);
  }

  @Post('reset-password')
  async resetPassword(@Body() updateuserdto: UpdateUserDto) {
    // Assuming updateuserdto contains 'token' and 'newPassword' fields
    const { passwordResetToken, password } = updateuserdto as any;
    return this.authService.resetPassword(passwordResetToken, password);
  }
}
