import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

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
      where: { email, isActive: true },
      select: [
        'user_id',
        'email',
        'password',
        'user_role',
        'isActive',
        'isActivated',
      ], // include password!
    });
  }
  //fund all users
  async findAll(): Promise<User[]> {
    return this.userRepository.find({ where: { isActive: true } });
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
      where: { passwordResetToken: token, isActive: true },
    });
  }

  //find by number
  async findByNumber(phone: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { phone, isActive: true } });
  }
  //find by id

  async findById(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { user_id: userId, isActive: true },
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
      throw new NotFoundException(`User not found`);
    }

    user.isActive = false;
    await this.userRepository.save(user);

    return { message: `User Deleted successfully` };
  }

  //restore user if requirement arise
  async restore(id: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { user_id: id },
    });
    if (!user) throw new NotFoundException('User not found');

    user.isActive = true;
    await this.userRepository.save(user);

    return { message: `User restored successfully` };
  }
}
