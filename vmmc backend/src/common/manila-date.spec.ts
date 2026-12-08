import { getManilaDateString, getManilaYear } from './manila-date';

describe('Manila date helpers', () => {
  it('uses the previous UTC date when it is the hour just before Manila midnight', () => {
    const justBeforeMidnight = new Date('2026-12-07T15:59:59.000Z');

    expect(getManilaDateString(justBeforeMidnight)).toBe('2026-12-07');
    expect(getManilaYear(justBeforeMidnight)).toBe(2026);
  });

  it('rolls to the next Manila date at midnight', () => {
    const justAfterMidnight = new Date('2026-12-07T16:00:00.000Z');

    expect(getManilaDateString(justAfterMidnight)).toBe('2026-12-08');
    expect(getManilaYear(justAfterMidnight)).toBe(2026);
  });
});
