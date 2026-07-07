import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { CourseStatus } from '@prisma/client';

@Injectable()
export class LessonsService {
    constructor(private readonly prisma: PrismaService) {}

    async createLesson(courseId: number, dto: CreateLessonDto) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId }
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (course.status !== CourseStatus.DRAFT) {
            throw new BadRequestException('Lessons can be added only to draft courses');
        }

        const lastLesson = await this.prisma.lesson.findFirst({
            where: {courseId},
            orderBy: {position: 'desc'}
        })

        const position = lastLesson ? lastLesson.position + 1 : 1;

        return this.prisma.lesson.create({
            data: {
                courseId,
                title: dto.title,
                description: dto.description,
                position,
                isFreePreview: dto.isFreePreview ?? false
            }
        });
    }
}
