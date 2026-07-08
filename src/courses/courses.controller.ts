import { Body, Controller, Param, ParseIntPipe, Post, Get } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('courses')
export class CoursesController {
    constructor(private readonly coursesService: CoursesService) {}

    @Get()
    getPublishedCourses() {
        return this.coursesService.getPublishedCourses();
    }

    @Get(':courseId')
    getPublishedCourseById(@Param('courseId', ParseIntPipe) courseId: number) {
        return this.coursesService.getPublishedCourseById(courseId);
    }

    @Post()
    createCourse(
        @Body() dto: CreateCourseDto,
        @CurrentUser() user: CurrentUser,
    ) {    
        return this.coursesService.createCourse(user.id, dto);
    }

    @Post(':courseId/access')
    accessCourse(
        @Param('courseId', ParseIntPipe) courseId: number,
        @CurrentUser() user: CurrentUser,
    ){
        return this.coursesService.accessCourse(courseId, user.id);
    }

    @Post(':courseId/publish')
    publishCourse(
        @Param('courseId', ParseIntPipe) courseId: number,
        @CurrentUser() user: CurrentUser,
    ) {
        return this.coursesService.publishCourse(courseId, user.id);
    }
}
