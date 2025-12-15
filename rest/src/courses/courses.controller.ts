ewing courses// Courses Controller - handles all course-related API requests
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { User } from '../users/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('courses')
export class CoursesController {
  constructor(private coursesService: CoursesService) {}

  // Get all courses - anyone can view
  @Get()
  getAll() {
    return this.coursesService.findAll();
  }

  // Get one course by ID - anyone can view
  @Get(':id')
  async getOne(@Param('id') id: number) {
    const course = await this.coursesService.findById(id);
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  // Create a new course - only admins can do this
  @Post()
  @UseGuards(JwtAuthGuard) // Requires login
  create(
    @Request() req: any,
    @Body() body: { title: string; description?: string },
  ) {
    // Simple check: only admins can create courses
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Only admins can create courses');
    }
    const instructor = { id: req.user.id } as User;
    return this.coursesService.create(body, instructor);
  }

  // Update a course - only admins can do this
  @Put(':id')
  @UseGuards(JwtAuthGuard) // Requires login
  async update(
    @Param('id') id: number,
    @Body() body: any,
    @Request() req: any,
  ) {
    // Simple check: only admins can update courses
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Only admins can update courses');
    }
    const course = await this.coursesService.update(id, body);
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  // Delete a course - only admins can do this
  @Delete(':id')
  @UseGuards(JwtAuthGuard) // Requires login
  delete(@Param('id') id: number, @Request() req: any) {
    // Simple check: only admins can delete courses
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Only admins can delete courses');
    }
    return this.coursesService.delete(id);
  }
}
