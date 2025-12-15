import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>, //Repository for database connection
  ) {}

  async findAll(): Promise<User[]> {
    return this.usersRepo.find();
  }

  async findOne(id: number): Promise<User | null> {
    return this.usersRepo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { email } });
  }

  async findByRole(role: 'admin' | 'student'): Promise<User[]> {
    return this.usersRepo.find({ where: { role } });
  }

  async create(user: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'student';
  }): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const newUser = this.usersRepo.create({
      ...user,
      password: hashedPassword,
    });
    return this.usersRepo.save(newUser);
  }

  async update(id: number, updatedUser: Partial<User>): Promise<User> {
    if (updatedUser.password) {
      updatedUser.password = await bcrypt.hash(updatedUser.password, 10);
    }
    await this.usersRepo.update(id, updatedUser);

    const updated = await this.findOne(id);
    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  async delete(id: number): Promise<void> {
    await this.usersRepo.delete(id);
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}
