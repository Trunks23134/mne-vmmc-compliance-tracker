import { describe, expect, it } from 'vitest'
import { clinicalStatusLabel, complianceStatusLabel } from './compliance-status'

describe('compliance status labels', () => {
  it('maps internal compliance states to the shared wording', () => {
    expect(complianceStatusLabel('COMPLIANT')).toBe('Cleared')
    expect(complianceStatusLabel('PENDING')).toBe('Pending Review')
    expect(complianceStatusLabel('NON_COMPLIANT')).toBe('Pending Review')
    expect(complianceStatusLabel('OVERDUE')).toBe('Overdue')
    expect(complianceStatusLabel('ON_LEAVE')).toBe('On Leave')
  })

  it('maps clinical states to the shared wording', () => {
    expect(clinicalStatusLabel('CRITICAL')).toBe('Under Clinical Review')
    expect(clinicalStatusLabel('COMPLIANT')).toBe('Cleared')
  })
})
