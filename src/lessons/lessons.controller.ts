import { Controller, ParseIntPipe, Query } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { Post, Body, Param, Get } from '@nestjs/common';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('courses/:courseId/lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  createLesson(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: CreateLessonDto,
    @CurrentUser() user: CurrentUser,
  ) {
    return this.lessonsService.createLesson(courseId, user.id, dto);
  }

  @Get(':lessonId')
  getCourseLesson(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Query('userId') userId?: string,
  ) {
    return this.lessonsService.getCourseLesson(
      courseId,
      lessonId,
      userId ? Number(userId) : undefined,
    );
  }
}
