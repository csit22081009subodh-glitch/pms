import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}
  //create user
  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepository.create(data);
    return this.userRepository.save(user);
  }
  //find by email for password reset
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      select: ['user_id', 'email', 'password', 'user_role', 'isActive'], // include password!
    });
  }
  //fund all users
  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }
  //update user

  async update(userId: string, updateData: Partial<User>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { user_id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    Object.assign(user, updateData); // merge new data
    return this.userRepository.save(user);
  }
  //find for password reset token
  async findByPasswordResetToken(token: string) {
    return this.userRepository.findOne({
      where: { passwordResetToken: token },
    });
  }

  //find by numbr
  async findByNumber(phone: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { phone } });
  }
  //find by id

  async findById(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { user_id: userId },
    });
    // console.log(user);

    if (!user) {
      throw new NotFoundException(`User with id not found`);
    }

    return user;
  }

  //delete user
  async remove(id: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { user_id: id } });

    if (!user) {
      throw new NotFoundException(`User with ID  not found`);
    }

    await this.userRepository.remove(user);

    return { message: `User with ID  deleted successfully` };
  }
}
