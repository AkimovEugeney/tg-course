import { Controller, ParseIntPipe } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { Post, Body, Param } from '@nestjs/common';
import { CreateLessonDto } from './dto/create-lesson.dto';

@Controller('courses/:courseId/lessons')
export class LessonsController {
    constructor(private readonly lessonsService: LessonsService) {}

    @Post()
    createLesson(
        @Param('courseId', ParseIntPipe) courseId: number,
        @Body() dto: CreateLessonDto) {
        return this.lessonsService.createLesson(courseId, dto);
        }
    }
