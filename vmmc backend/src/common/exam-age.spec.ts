import { getExamAgeWarning, isExamOlderThanSixMonths } from './exam-age';

describe('exam age', () => {
  const now = new Date('2026-12-07T15:59:59.000Z');

  it('warns for a date older than six calendar months', () => {
    expect(isExamOlderThanSixMonths('2026-06-06', now)).toBe(true);
    expect(getExamAgeWarning('2026-06-06', now)).toContain('over 6 months');
  });

  it('does not warn at exactly six calendar months', () => {
    expect(isExamOlderThanSixMonths('2026-06-07', now)).toBe(false);
  });

  it('does not warn for a recent exam', () => {
    expect(getExamAgeWarning('2026-11-30', now)).toBeNull();
  });
});
