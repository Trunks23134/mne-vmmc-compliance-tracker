import { getManilaNow } from './manila-date';

export const MAX_EXAM_AGE_MONTHS = 6;

export function isExamOlderThanSixMonths(examDate: string, now = new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(examDate);
  if (!match) return false;
  const [, year, month, day] = match;
  const exam = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(exam.getTime())) return false;

  const manilaNow = getManilaNow(now);
  const cutoff = new Date(Date.UTC(
    manilaNow.getUTCFullYear(),
    manilaNow.getUTCMonth() - MAX_EXAM_AGE_MONTHS,
    manilaNow.getUTCDate(),
  ));
  return exam.getTime() < cutoff.getTime();
}

export function getExamAgeWarning(examDate: string, now = new Date()) {
  return isExamOlderThanSixMonths(examDate, now)
    ? 'This exam is over 6 months old. It may require re-validation.'
    : null;
}
