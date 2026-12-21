import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Role } from '../common/auth';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true }) name: string;
  @Prop({ required: true, unique: true, lowercase: true, trim: true }) email: string;
  @Prop({ required: true, select: false }) password: string;
  @Prop({ type: String, enum: Object.values(Role), required: true }) role: Role;
}
export const UserSchema = SchemaFactory.createForClass(User);
