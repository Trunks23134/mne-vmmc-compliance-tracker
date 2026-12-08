import { describe, expect, it } from 'vitest'
import { getExamAgeWarning } from './exam-age'

describe('getExamAgeWarning', () => {
  const now = new Date('2026-12-07T15:59:59.000Z')

  it('warns for an exam older than six calendar months', () => {
    expect(getExamAgeWarning('2026-06-06', now)).toContain('over 6 months')
  })

  it('does not warn at exactly six calendar months', () => {
    expect(getExamAgeWarning('2026-06-07', now)).toBeNull()
  })

  it('does not warn for a recent exam', () => {
    expect(getExamAgeWarning('2026-11-30', now)).toBeNull()
  })
})
