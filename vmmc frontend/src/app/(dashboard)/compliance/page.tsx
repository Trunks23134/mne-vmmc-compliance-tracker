import type { Metadata } from 'next'
import Compliance from '@/screens/Compliance'

export const metadata: Metadata = { title: 'Compliance Registry' }

export default function CompliancePage() {
  return <Compliance />
}
