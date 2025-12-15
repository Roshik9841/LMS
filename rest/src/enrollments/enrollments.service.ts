import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from './enrollement.entity';
import { Course } from '../courses/course.entity';
import { User } from '../users/user.entity';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentsRepo: Repository<Enrollment>,
    @InjectRepository(Course)
    private coursesRepo: Repository<Course>,
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async enroll(studentId: number, courseId: number): Promise<Enrollment> {
    //studentId user le pathako id
    // Check if already enrolled
    const existing = await this.enrollmentsRepo.findOne({
      where: { student: { id: studentId }, course: { id: courseId } },
    });

    if (existing) {
      throw new ConflictException('Already enrolled in this course');
    }

    // Verify user exists
    const student = await this.usersRepo.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException('User not found');
    }

    const enrollment = this.enrollmentsRepo.create({
      student: { id: studentId } as User, //yo as User kina garya
      course: { id: courseId } as Course,
    });

    return this.enrollmentsRepo.save(enrollment);
  }

  async getEnrollmentsByStudent(studentId: number): Promise<Enrollment[]> {
    return this.enrollmentsRepo.find({
      where: { student: { id: studentId } }, //yo part bujena
      relations: ['course', 'course.instructor'],
    });
  }

  async getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]> {
    return this.enrollmentsRepo.find({
      where: { course: { id: courseId } },
      relations: ['student'],
    });
  }

  async unenroll(studentId: number, courseId: number): Promise<void> {
    const enrollment = await this.enrollmentsRepo.findOne({
      where: { student: { id: studentId }, course: { id: courseId } },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    await this.enrollmentsRepo.remove(enrollment);
  }

  async isEnrolled(studentId: number, courseId: number): Promise<boolean> {
    const enrollment = await this.enrollmentsRepo.findOne({
      where: { student: { id: studentId }, course: { id: courseId } },
    });
    return !!enrollment;
  }
}
