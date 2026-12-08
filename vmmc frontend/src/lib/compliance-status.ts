export type ComplianceState = 'COMPLIANT' | 'PENDING' | 'NON_COMPLIANT' | 'OVERDUE' | 'ON_LEAVE'
export type ClinicalStatus = 'COMPLIANT' | 'CRITICAL' | 'PENDING'

export function complianceStatusLabel(status: ComplianceState) {
  if (status === 'COMPLIANT') return 'Cleared'
  if (status === 'OVERDUE') return 'Overdue'
  if (status === 'ON_LEAVE') return 'On Leave'
  if (status === 'NON_COMPLIANT') return 'Pending Review'
  return 'Pending Review'
}

export function clinicalStatusLabel(status: ClinicalStatus) {
  if (status === 'CRITICAL') return 'Under Clinical Review'
  if (status === 'COMPLIANT') return 'Cleared'
  return 'Pending Review'
}
