import { Question, QuestionType } from '../quizzes/quiz.schema';
import { computeResult, gradeAnswers } from './grading';

const questions = [
  { _id: 'a', type: QuestionType.MULTIPLE, points: 2, options: [{ isCorrect: true }, { isCorrect: true }, { isCorrect: false }] },
  { _id: 'b', type: QuestionType.TEXT, points: 3, options: [] },
] as unknown as Question[];

describe('grading', () => {
  it('gives no points for a partial multiple choice', () => {
    expect(gradeAnswers(questions, [{ questionId: 'a', selected: [0] }])[0].points).toBe(0);
  });
  it('keeps the result hidden until free text is graded', () => {
    const answers = gradeAnswers(questions, [{ questionId: 'a', selected: [1, 0] }, { questionId: 'b', text: 'x' }]);
    expect(computeResult(answers, 5).score).toBeNull();
    answers[1].points = 1;
    expect(computeResult(answers, 5)).toMatchObject({ score: 3, percentage: 60 });
  });
});
