import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Classroom {
  @Prop({ required: true }) name: string;
  @Prop() description?: string;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) trainerId: Types.ObjectId;
  @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: 'User' }], default: [] }) learnerIds: Types.ObjectId[];
}
export const ClassroomSchema = SchemaFactory.createForClass(Classroom);

@Schema({ timestamps: true })
export class Invitation {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Classroom', required: true }) classId: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) learnerId: Types.ObjectId;
  @Prop({ type: String, enum: ['pending', 'accepted', 'refused'], default: 'pending' }) status: string;
}
export const InvitationSchema = SchemaFactory.createForClass(Invitation);
InvitationSchema.index({ classId: 1, learnerId: 1 }, { unique: true });
