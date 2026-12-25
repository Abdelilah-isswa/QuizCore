import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ClassesModule } from '../classes/classes.module';
import { AuthGuard, AuthUser, CurrentUser, Role, Roles, RolesGuard } from '../common/auth';
import { ObjectIdPipe } from '../common/object-id.pipe';
import { CreateQuizDto, UpdateQuizDto } from './quiz.dto';
import { Quiz, QuizSchema } from './quiz.schema';
import { QuizzesService } from './quizzes.service';

@ApiBearerAuth() @UseGuards(AuthGuard, RolesGuard) @Controller()
export class QuizzesController {
  constructor(private readonly service: QuizzesService) {}
  @Post('quizzes') @Roles(Role.TRAINER) create(@Body() dto: CreateQuizDto, @CurrentUser() u: AuthUser) { return this.service.create(dto, u); }
  @Get('classes/:classId/quizzes')
  list(@Param('classId', ObjectIdPipe) classId: string, @CurrentUser() u: AuthUser) { return this.service.listByClass(classId, u); }
  @Get('quizzes/:id')
  async findOne(@Param('id', ObjectIdPipe) id: string, @CurrentUser() u: AuthUser) { return this.service.view(await this.service.findAccessible(id, u), u); }
  @Patch('quizzes/:id') @Roles(Role.TRAINER)
  update(@Param('id', ObjectIdPipe) id: string, @Body() dto: UpdateQuizDto, @CurrentUser() u: AuthUser) { return this.service.update(id, dto, u); }
  @Delete('quizzes/:id') @Roles(Role.TRAINER) @HttpCode(204)
  remove(@Param('id', ObjectIdPipe) id: string, @CurrentUser() u: AuthUser) { return this.service.remove(id, u); }
  @Post('quizzes/:id/publish') @Roles(Role.TRAINER) @HttpCode(200)
  publish(@Param('id', ObjectIdPipe) id: string, @CurrentUser() u: AuthUser) { return this.service.publish(id, u); }
}

@Module({
  imports: [ClassesModule, MongooseModule.forFeature([{ name: Quiz.name, schema: QuizSchema }])],
  controllers: [QuizzesController],
  providers: [QuizzesService],
  exports: [QuizzesService],
})
export class QuizzesModule {}
