import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository, FindOptionsWhere } from 'typeorm';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepository.create(data);
    return this.userRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      select: ['user_id', 'email', 'password', 'user_role', 'isActive'], // include password!
    });
  }

  findAll() {
    return `This action returns all user`;
  }

  async update(userId: string, updateData: Partial<User>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { user_id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    Object.assign(user, updateData); // merge new data
    return this.userRepository.save(user);
  }

  async findByPasswordResetToken(token: string) {
    return this.userRepository.findOne({
      where: { passwordResetToken: token },
    });
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
