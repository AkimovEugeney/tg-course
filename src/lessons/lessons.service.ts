import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { CourseStatus, EnrollmentStatus } from '@prisma/client';

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCourseLesson(courseId: number, lessonId: number, userId?: number) {
    const lesson = await this.prisma.lesson.findFirst({
      where: {
        id: lessonId,
        courseId,
        course: {
          status: CourseStatus.PUBLISHED,
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    if (lesson.isFreePreview) {
      return lesson;
    }

    if (!userId) {
      throw new ForbiddenException('You do not have access to this lesson');
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (enrollment?.status !== EnrollmentStatus.ACTIVE) {
      throw new ForbiddenException('You do not have access to this lesson');
    }

    return lesson;
  }

  async createLesson(courseId: number, authorId: number, dto: CreateLessonDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.status !== CourseStatus.DRAFT) {
      throw new BadRequestException(
        'Lessons can be added only to draft courses',
      );
    }

    if (course.authorId !== authorId) {
      throw new ForbiddenException(
        'Only the author can add lessons to this course',
      );
    }

    const lastLesson = await this.prisma.lesson.findFirst({
      where: { courseId },
      orderBy: { position: 'desc' },
    });

    const position = lastLesson ? lastLesson.position + 1 : 1;

    return this.prisma.lesson.create({
      data: {
        courseId,
        title: dto.title,
        description: dto.description,
        position,
        isFreePreview: dto.isFreePreview ?? false,
      },
    });
  }
}
