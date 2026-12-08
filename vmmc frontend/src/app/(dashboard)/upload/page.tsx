import type { Metadata } from 'next'
import Upload from '@/screens/Upload'

export const metadata: Metadata = { title: 'Upload Documents' }

export default function UploadPage() {
  return <Upload />
}
