import { OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { QuestionType } from './quiz.schema';

export class OptionDto {
  @IsString() @IsNotEmpty() text: string;
  @IsBoolean() isCorrect: boolean;
}
export class QuestionDto {
  @IsEnum(QuestionType) type: QuestionType;
  @IsString() @IsNotEmpty() text: string;
  @IsInt() @Min(1) points: number;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => OptionDto) options?: OptionDto[];
}
export class CreateQuizDto {
  @IsMongoId() classId: string;
  @IsString() @IsNotEmpty() title: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => QuestionDto) questions: QuestionDto[];
}
export class UpdateQuizDto extends PartialType(OmitType(CreateQuizDto, ['classId'] as const)) {}
