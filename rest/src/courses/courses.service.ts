// src/courses/courses.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './course.entity';
import { User } from '../users/user.entity';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private coursesRepo: Repository<Course>,
  ) {}

  findAll(): Promise<Course[]> {
    return this.coursesRepo.find({ relations: ['instructor'] });
  }

  async findById(id: number): Promise<Course | null> {
    return this.coursesRepo.findOne({
      where: { id },
      relations: ['instructor'],
    });
  }

  create(course: Partial<Course>, instructor: User) {
    const newCourse = this.coursesRepo.create({ ...course, instructor });
    return this.coursesRepo.save(newCourse);
  }

  async update(id: number, data: Partial<Course>) {
    await this.coursesRepo.update(id, data);
    return this.findById(id);
  }

  delete(id: number) {
    return this.coursesRepo.delete(id);
  }
}
