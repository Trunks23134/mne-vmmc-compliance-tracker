export const MAX_EXAM_AGE_MONTHS = 6

export function getExamAgeWarning(examDate: string, now = new Date()) {
  if (!examDate) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(examDate)
  if (!match) return null
  const [, year, month, day] = match
  const exam = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  if (Number.isNaN(exam.getTime())) return null
  const manilaNow = new Date(now.getTime() + 8 * 60 * 60 * 1000)
  const cutoff = new Date(Date.UTC(
    manilaNow.getUTCFullYear(),
    manilaNow.getUTCMonth() - MAX_EXAM_AGE_MONTHS,
    manilaNow.getUTCDate(),
  ))
  return exam.getTime() < cutoff.getTime()
    ? 'This exam is over 6 months old. It may require re-validation.'
    : null
}
