import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';

@Schema({ _id: false })
export class Answer {
  @Prop({ required: true }) questionId: string;
  @Prop({ type: [Number], default: [] }) selected: number[];
  @Prop({ default: '' }) text: string;
  @Prop({ type: Number, default: null }) points: number | null;
}
const AnswerSchema = SchemaFactory.createForClass(Answer);

@Schema({ timestamps: true })
export class Attempt {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Quiz', required: true }) quizId: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) learnerId: Types.ObjectId;
  @Prop({ type: [AnswerSchema], default: [] }) answers: Answer[];
  @Prop({ required: true }) status: string;
  @Prop({ type: Number, default: null }) score: number | null;
  @Prop({ type: Number, default: null }) percentage: number | null;
  @Prop({ required: true }) maxScore: number;
}
export const AttemptSchema = SchemaFactory.createForClass(Attempt);
AttemptSchema.index({ quizId: 1, learnerId: 1 }, { unique: true });
