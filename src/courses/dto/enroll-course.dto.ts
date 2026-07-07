import { IsInt } from "class-validator";

export class AccessCourseDto {
  @IsInt()
  userId!: number;
}