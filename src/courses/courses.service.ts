import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, PublishCourseDto } from './dto/create-course.dto';
import {
  BadRequestException,
  NotFoundException,
  Injectable,
} from '@nestjs/common';
import { CourseStatus, EnrollmentStatus } from '@prisma/client';
import { AccessCourseDto } from './dto/enroll-course.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublishedCourses() {
    return this.prisma.course.findMany({
      where: {
        status: CourseStatus.PUBLISHED,
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async getPublishedCourseById(courseId: number) {
    const course = await this.prisma.course.findUnique({
      where: {
        id: courseId,
        status: CourseStatus.PUBLISHED,
      },
      include: {
        lessons: {
          orderBy: { position: 'asc' },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  async createCourse(dto: CreateCourseDto) {
    const author = await this.prisma.user.findUnique({
      where: { id: dto.authorId },
    });

    if (!author) {
      throw new NotFoundException('Author not found');
    }

    if (dto.isFree && dto.price > 0) {
      throw new BadRequestException('Free course cannot have a price');
    }

    if (!dto.isFree && Number(dto.price) <= 0) {
      throw new BadRequestException(
        'Paid course must have a price greater than 0',
      );
    }

    return this.prisma.course.create({
      data: {
        authorId: dto.authorId,
        title: dto.title,
        description: dto.description,
        price: dto.price,
        isFree: dto.isFree,
        status: CourseStatus.DRAFT,
      },
    });
  }

  async publishCourse(courseId: number, dto: PublishCourseDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.authorId !== dto.authorId) {
      throw new BadRequestException('Only the author can publish the course');
    }

    if (course.status !== CourseStatus.DRAFT) {
      throw new BadRequestException('Only draft courses can be published');
    }

    const lessonsCount = await this.prisma.lesson.count({
      where: { courseId },
    });

    if (lessonsCount === 0) {
      throw new BadRequestException('Course must have at least one lesson');
    }

    return this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.PUBLISHED },
    });
  }

  async accessCourse(courseId: number, dto: AccessCourseDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.status !== CourseStatus.PUBLISHED) {
      throw new BadRequestException('Course is not published yet');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingEnrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: dto.userId,
          courseId,
        },
      },
    });

    if (existingEnrollment?.status === EnrollmentStatus.ACTIVE) {
      return {
        status: EnrollmentStatus.ACTIVE,
      };
    }

    if (course.isFree) {
      const enrollment = await this.prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: dto.userId,
            courseId,
          },
        },
        update: {
          status: EnrollmentStatus.ACTIVE,
        },
        create: {
          userId: dto.userId,
          courseId,
          status: EnrollmentStatus.ACTIVE,
        },
      });

      return {
        status: enrollment.status,
      };
    }

    const enrollment = await this.prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: dto.userId,
          courseId,
        },
      },
      update: {
        status: EnrollmentStatus.PENDING_PAYMENT,
      },
      create: {
        userId: dto.userId,
        courseId,
        status: EnrollmentStatus.PENDING_PAYMENT,
      },
    });

    return {
      status: enrollment.status,
      paymentUrl: null,
    };
  }
}
