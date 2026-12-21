import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './user.schema';

const models = MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]);
@Module({ imports: [models], exports: [models] })
export class UsersModule {}
