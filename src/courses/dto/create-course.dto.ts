import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min, IsBoolean } from "class-validator";

export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    title!: string;
    @IsString()
    @IsOptional()
    description!: string;
    @IsNumber()
    @Min(0)
    price!: number;
    @IsBoolean()
    isFree!: boolean;
  }