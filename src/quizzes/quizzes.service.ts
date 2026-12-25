import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassesService } from '../classes/classes.service';
import { AuthUser, Role } from '../common/auth';
import { CreateQuizDto, UpdateQuizDto } from './quiz.dto';
import { publicationErrors } from './quiz.rules';
import { Quiz } from './quiz.schema';

@Injectable()
export class QuizzesService {
  constructor(@InjectModel(Quiz.name) private readonly quizzes: Model<Quiz>, private readonly classes: ClassesService) {}

  async create(dto: CreateQuizDto, user: AuthUser) {
    await this.classes.assertAccess(dto.classId, user);
    return this.quizzes.create(dto);
  }

  async findAccessible(id: string, user: AuthUser) {
    const quiz = await this.quizzes.findById(id);
    if (!quiz || (user.role === Role.LEARNER && quiz.status !== 'published')) throw new NotFoundException('Quiz not found');
    await this.classes.assertAccess(quiz.classId.toString(), user);
    return quiz;
  }

  /** Hides the correct answers from learners. */
  view(quiz: any, user: AuthUser) {
    const data = quiz.toObject();
    if (user.role === Role.LEARNER) {
      data.questions.forEach((q: any) => (q.options = q.options.map((o: any) => ({ text: o.text }))));
    }
    return data;
  }

  async listByClass(classId: string, user: AuthUser) {
    await this.classes.assertAccess(classId, user);
    const filter = user.role === Role.LEARNER ? { classId, status: 'published' } : { classId };
    return (await this.quizzes.find(filter)).map((q) => this.view(q, user));
  }

  private async findDraft(id: string, user: AuthUser) {
    const quiz = await this.findAccessible(id, user);
    if (quiz.status !== 'draft') throw new ConflictException('A published quiz cannot be changed');
    return quiz;
  }

  async update(id: string, dto: UpdateQuizDto, user: AuthUser) {
    const quiz = await this.findDraft(id, user);
    quiz.set(dto);
    return quiz.save();
  }

  async remove(id: string, user: AuthUser) {
    await (await this.findDraft(id, user)).deleteOne();
  }

  async publish(id: string, user: AuthUser) {
    const quiz = await this.findDraft(id, user);
    const errors = publicationErrors(quiz.questions);
    if (errors.length) throw new BadRequestException(errors);
    quiz.status = 'published';
    return quiz.save();
  }
}
