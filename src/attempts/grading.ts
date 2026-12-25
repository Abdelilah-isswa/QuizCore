import { Question, QuestionType } from '../quizzes/quiz.schema';

export interface Submitted { questionId: string; selected?: number[]; text?: string; }
export interface Graded { questionId: string; selected: number[]; text: string; points: number | null; }

/** Choice questions are all-or-nothing. Answered free text stays null until a trainer grades it. */
export function gradeAnswers(questions: Question[], submitted: Submitted[]): Graded[] {
  return questions.map((q) => {
    const questionId = String(q._id);
    const answer = submitted.find((a) => a.questionId === questionId);
    const selected = answer?.selected ?? [];
    const text = answer?.text?.trim() ?? '';
    if (q.type === QuestionType.TEXT) return { questionId, selected: [], text, points: text ? null : 0 };
    const correct = q.options.flatMap((o, i) => (o.isCorrect ? [i] : []));
    const ok = selected.length === correct.length && correct.every((i) => selected.includes(i));
    return { questionId, selected, text: '', points: ok ? q.points : 0 };
  });
}

export function computeResult(answers: { points: number | null }[], maxScore: number) {
  if (answers.some((a) => a.points === null)) return { status: 'pending', score: null, percentage: null, maxScore };
  const score = answers.reduce((sum, a) => sum + (a.points as number), 0);
  const percentage = maxScore ? Math.round((score / maxScore) * 10000) / 100 : 0;
  return { status: 'graded', score, percentage, maxScore };
}
