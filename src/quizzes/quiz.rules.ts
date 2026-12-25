import { Question, QuestionType } from './quiz.schema';

/** Returns the list of rule violations; an empty list means the quiz can be published. */
export function publicationErrors(questions: Question[]): string[] {
  if (!questions.length) return ['A quiz needs at least one question'];
  return questions.flatMap((q, i) => {
    const count = q.options?.length ?? 0;
    const correct = q.options?.filter((o) => o.isCorrect).length ?? 0;
    const label = `Question ${i + 1}`;
    if (q.type === QuestionType.TEXT) return count ? [`${label}: free text cannot have options`] : [];
    if (count < 2) return [`${label}: at least 2 options required`];
    if (q.type === QuestionType.SINGLE && correct !== 1) return [`${label}: exactly 1 correct option required`];
    if (correct < 1) return [`${label}: at least 1 correct option required`];
    return [];
  });
}
