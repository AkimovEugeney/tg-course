import { Body, Controller, Param, ParseIntPipe, Post, Get } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto, PublishCourseDto } from './dto/create-course.dto';
import { AccessCourseDto } from './dto/enroll-course.dto';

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
    createCourse(@Body() dto: CreateCourseDto) {    
        return this.coursesService.createCourse(dto);
    }

    @Post(':courseId/access')
    accessCourse(
        @Param('courseId', ParseIntPipe) courseId: number,
        @Body() dto: AccessCourseDto
    ){
        return this.coursesService.accessCourse(courseId, dto);
    }

    @Post(':courseId/publish')
    publishCourse(
        @Param('courseId', ParseIntPipe) courseId: number,
        @Body() dto: PublishCourseDto
    ) {
        return this.coursesService.publishCourse(courseId, dto);
    }
}
