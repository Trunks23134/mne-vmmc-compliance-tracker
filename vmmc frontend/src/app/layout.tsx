import type { Metadata } from 'next'
import { Poppins, Public_Sans } from 'next/font/google'
import './globals.css'
import MotionRoot from '@/components/MotionRoot'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
})

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-public-sans',
})

export const metadata: Metadata = {
  title: {
    default: 'VMMC Surveillance',
    template: '%s | VMMC Surveillance',
  },
  description: 'TB DOTS & Pulmonary Compliance Registry',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${publicSans.variable}`}
        suppressHydrationWarning
      >
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  )
}
