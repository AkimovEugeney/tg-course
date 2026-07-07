import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateLessonDto {
    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsBoolean()
    @IsOptional()
    isFreePreview?: boolean;
}