import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthUser } from '../common/auth';
import { QuestionType } from '../quizzes/quiz.schema';
import { QuizzesService } from '../quizzes/quizzes.service';
import { GradeDto, SubmitDto } from './attempt.dto';
import { Attempt } from './attempt.schema';
import { computeResult, gradeAnswers } from './grading';

@Injectable()
export class AttemptsService {
  constructor(@InjectModel(Attempt.name) private readonly attempts: Model<Attempt>, private readonly quizzes: QuizzesService) {}

  async submit(quizId: string, dto: SubmitDto, user: AuthUser) {
    const quiz = await this.quizzes.findAccessible(quizId, user);
    for (const answer of dto.answers) {
      const q = quiz.questions.find((item) => String(item._id) === answer.questionId);
      if (!q) throw new BadRequestException('Unknown question');
      const selected = answer.selected ?? [];
      if (selected.some((i) => i >= q.options.length)) throw new BadRequestException('Unknown option');
      if (q.type === QuestionType.SINGLE && selected.length > 1) throw new BadRequestException('Only one choice allowed');
    }
    const answers = gradeAnswers(quiz.questions, dto.answers);
    const maxScore = quiz.questions.reduce((sum, q) => sum + q.points, 0);
    try {
      const attempt = await this.attempts.create({ quizId, learnerId: user.id, answers, ...computeResult(answers, maxScore) });
      return this.summary(attempt);
    } catch (error: any) {
      if (error.code === 11000) throw new ConflictException('Quiz already submitted');
      throw error;
    }
  }

  private summary(a: any) {
    return { id: a.id, quizId: a.quizId, status: a.status, score: a.score, maxScore: a.maxScore, percentage: a.percentage };
  }

  async mine(learnerId: string) {
    return (await this.attempts.find({ learnerId })).map((a) => this.summary(a));
  }

  async forQuiz(quizId: string, user: AuthUser) {
    await this.quizzes.findAccessible(quizId, user);
    return this.attempts.find({ quizId }).populate('learnerId', 'name email');
  }

  async grade(id: string, dto: GradeDto, user: AuthUser) {
    const attempt = await this.attempts.findById(id);
    if (!attempt) throw new NotFoundException('Attempt not found');
    const quiz = await this.quizzes.findAccessible(attempt.quizId.toString(), user);
    for (const grade of dto.grades) {
      const q = quiz.questions.find((item) => String(item._id) === grade.questionId);
      const answer = attempt.answers.find((a) => a.questionId === grade.questionId);
      if (!q || !answer || q.type !== QuestionType.TEXT) throw new BadRequestException('Only free-text answers can be graded');
      if (grade.points > q.points) throw new BadRequestException(`Maximum is ${q.points} points`);
      answer.points = grade.points;
    }
    attempt.set(computeResult(attempt.answers, attempt.maxScore));
    return attempt.save();
  }
}
