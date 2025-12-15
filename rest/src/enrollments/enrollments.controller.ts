import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('enrollments')
@UseGuards(JwtAuthGuard)
export class EnrollmentsController {
  constructor(private enrollmentsService: EnrollmentsService) {}

  @Post('course/:courseId')
  async enroll(@Request() req: any, @Param('courseId') courseId: number) {   //request le kun chahi user bata pathako bhanera herxa ani tesma rakhxa
    return this.enrollmentsService.enroll(req.user.id, courseId);
  }

  @Get('my-courses')
  async getMyCourses(@Request() req: any) {
    return this.enrollmentsService.getEnrollmentsByStudent(req.user.id);
  }

  @Get('course/:courseId')
  async getCourseEnrollments(@Param('courseId') courseId: number) {
    return this.enrollmentsService.getEnrollmentsByCourse(courseId);
  }

  @Delete('course/:courseId')
  async unenroll(@Request() req: any, @Param('courseId') courseId: number) {
    await this.enrollmentsService.unenroll(req.user.id, courseId);
    return { message: 'Successfully unenrolled' };
  }
}
