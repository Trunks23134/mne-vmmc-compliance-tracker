export function formatFullDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export function formatBirthDate(isoDate: string) {
  if (!isoDate) return ''
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export function calculateAge(isoDate: string) {
  if (!isoDate) return ''
  const birth = new Date(`${isoDate}T00:00:00`)
  const today = new Date(Date.now() + 8 * 60 * 60 * 1000)
  let age = getManilaYear() - birth.getUTCFullYear()
  const hasHadBirthdayThisYear = today.getUTCMonth() > birth.getUTCMonth() || (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() >= birth.getUTCDate())
  if (!hasHadBirthdayThisYear) age -= 1
  return String(age)
}

export function formatLogTime(iso: string) {
  const date = new Date(iso)
  const datePart = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${datePart} • ${timePart}`.toUpperCase()
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const escape = (v: unknown) => {
    const value = String(v ?? '')
    const safeValue = /^[\s]*[=+\-@\t\r]/.test(value) ? `'${value}` : value
    return `"${safeValue.replace(/"/g, '""')}"`
  }
  return [headers.join(','), ...rows.map(row => headers.map(h => escape(row[h])).join(','))].join('\n')
}
import { getManilaYear } from './manila-date'
