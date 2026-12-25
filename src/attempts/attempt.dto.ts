import { Type } from 'class-transformer';
import { ArrayUnique, IsArray, IsInt, IsMongoId, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export class AnswerDto {
  @IsMongoId() questionId: string;
  @IsOptional() @IsArray() @ArrayUnique() @IsInt({ each: true }) @Min(0, { each: true }) selected?: number[];
  @IsOptional() @IsString() text?: string;
}
export class SubmitDto {
  @IsArray() @ArrayUnique((a: AnswerDto) => a.questionId) @ValidateNested({ each: true }) @Type(() => AnswerDto) answers: AnswerDto[];
}
export class GradeItemDto {
  @IsMongoId() questionId: string;
  @IsNumber() @Min(0) points: number;
}
export class GradeDto {
  @IsArray() @ValidateNested({ each: true }) @Type(() => GradeItemDto) grades: GradeItemDto[];
}
