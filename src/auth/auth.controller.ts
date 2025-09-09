import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Role } from 'src/common/enums/user.role.enum';
import { Roles } from './decorators/roles.decorators';
import { User } from 'src/user/entities/user.entity';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { LoginDto } from './dto/login-dto';
import { GetUser } from './decorators/getuser.decorator';
import { UpdateUserDto } from 'src/user/dto/update-user.dto';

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
}
