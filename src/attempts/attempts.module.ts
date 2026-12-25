import { Body, Controller, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard, AuthUser, CurrentUser, Role, Roles, RolesGuard } from '../common/auth';
import { ObjectIdPipe } from '../common/object-id.pipe';
import { QuizzesModule } from '../quizzes/quizzes.module';
import { GradeDto, SubmitDto } from './attempt.dto';
import { Attempt, AttemptSchema } from './attempt.schema';
import { AttemptsService } from './attempts.service';

@ApiBearerAuth() @UseGuards(AuthGuard, RolesGuard) @Controller()
export class AttemptsController {
  constructor(private readonly service: AttemptsService) {}
  @Post('quizzes/:id/attempts') @Roles(Role.LEARNER)
  submit(@Param('id', ObjectIdPipe) id: string, @Body() dto: SubmitDto, @CurrentUser() u: AuthUser) { return this.service.submit(id, dto, u); }
  @Get('attempts/mine') @Roles(Role.LEARNER) mine(@CurrentUser() u: AuthUser) { return this.service.mine(u.id); }
  @Get('quizzes/:id/attempts') @Roles(Role.TRAINER)
  forQuiz(@Param('id', ObjectIdPipe) id: string, @CurrentUser() u: AuthUser) { return this.service.forQuiz(id, u); }
  @Patch('attempts/:id/grade') @Roles(Role.TRAINER)
  grade(@Param('id', ObjectIdPipe) id: string, @Body() dto: GradeDto, @CurrentUser() u: AuthUser) { return this.service.grade(id, dto, u); }
}

@Module({
  imports: [QuizzesModule, MongooseModule.forFeature([{ name: Attempt.name, schema: AttemptSchema }])],
  controllers: [AttemptsController],
  providers: [AttemptsService],
})
export class AttemptsModule {}
