import type { Metadata } from 'next'
import Profile from '@/screens/Profile'

export const metadata: Metadata = { title: 'Account Settings' }

export default function ProfilePage() {
  return <Profile />
}
