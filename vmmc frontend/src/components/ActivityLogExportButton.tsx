'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { toCsv } from '@/lib/format'
import { ApiConnectionError, ApiError } from '@/lib/api'
import type { ActivityLogEntry } from '@/lib/profile-types'

export default function ActivityLogExportButton({
  entries,
  loadAllEntries,
}: {
  entries: ActivityLogEntry[]
  loadAllEntries: () => Promise<ActivityLogEntry[]>
}) {
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  const download = async () => {
    setDownloading(true)
    setError('')
    try {
      const allEntries = await loadAllEntries()
      const csv = toCsv(allEntries.map(({ title, time, ip }) => ({ title, time, ip: ip ?? '' })))
      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'vmmc-activity-data-log.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      if (err instanceof ApiError) setError(err.message)
      else if (err instanceof ApiConnectionError) setError('Connection is slow — please try again.')
      else setError('Could not export activity log. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <span>
      <button
        type="button"
        onClick={download}
        disabled={entries.length === 0 || downloading}
        aria-label="Download activity data log as CSV"
        title="Download activity data log as CSV"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f0fff4', color: '#008d46', border: '1px solid #c6f6d5', borderRadius: 999, padding: '7px 10px', fontSize: 10, fontWeight: 800, cursor: entries.length && !downloading ? 'pointer' : 'not-allowed', opacity: entries.length && !downloading ? 1 : 0.55 }}
      >
        <Download size={13} />
        {downloading ? '…' : 'CSV'}
      </button>
      {error && <span role="alert" style={{ display: 'block', marginTop: 4, color: '#c53030', fontSize: 10 }}>{error}</span>}
    </span>
  )
}
