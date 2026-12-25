import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';

export enum QuestionType { SINGLE = 'single', MULTIPLE = 'multiple', TEXT = 'text' }

@Schema({ _id: false })
export class Option {
  @Prop({ required: true }) text: string;
  @Prop({ default: false }) isCorrect: boolean;
}
const OptionSchema = SchemaFactory.createForClass(Option);

@Schema()
export class Question {
  _id?: Types.ObjectId;
  @Prop({ type: String, enum: Object.values(QuestionType), required: true }) type: QuestionType;
  @Prop({ required: true }) text: string;
  @Prop({ required: true, min: 1 }) points: number;
  @Prop({ type: [OptionSchema], default: [] }) options: Option[];
}
const QuestionSchema = SchemaFactory.createForClass(Question);

@Schema({ timestamps: true })
export class Quiz {
  @Prop({ required: true }) title: string;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Classroom', required: true }) classId: Types.ObjectId;
  @Prop({ type: String, enum: ['draft', 'published'], default: 'draft' }) status: string;
  @Prop({ type: [QuestionSchema], default: [] }) questions: Question[];
}
export const QuizSchema = SchemaFactory.createForClass(Quiz);
