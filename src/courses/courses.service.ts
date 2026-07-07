import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, PublishCourseDto } from './dto/create-course.dto';
import { BadRequestException, NotFoundException, Injectable } from '@nestjs/common';
import { CourseStatus } from '@prisma/client';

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

    async createCourse(dto: CreateCourseDto) {
        const author = await this.prisma.user.findUnique({
            where: {id : dto.authorId}
        })

        if (!author) {
            throw new NotFoundException('Author not found');
        }

        if(dto.isFree && dto.price > 0) {
            throw new BadRequestException('Free course cannot have a price');
        }

        if (!dto.isFree && Number(dto.price) <= 0) {
            throw new BadRequestException('Paid course must have a price greater than 0');
        }

        return this.prisma.course.create({
            data: {
                authorId: dto.authorId,
                title: dto.title,
                description: dto.description,
                price: dto.price,
                isFree: dto.isFree,
                status: CourseStatus.DRAFT,
            }
        })

    }

    async publishCourse(courseId: number, dto: PublishCourseDto) {
        const course = await this.prisma.course.findUnique({
            where: {id: courseId}
        })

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
            where: {id: courseId},
            data: {status: CourseStatus.PUBLISHED}
        })
    }
}
