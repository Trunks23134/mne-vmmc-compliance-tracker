export interface ActivityLogEntry {
  title: string
  time: string
  ip: string | null
}

export const ACTIVITY_LOG_PREVIEW_LIMIT = 4

export interface LoginHistoryEntry {
  device: string
  ip: string | null
  time: string
  current: boolean
}

export interface DeviceEntry {
  id: string
  name: string
  deviceType: string | null
  lastActive: string | null
  isCurrent: boolean
}

export interface PerformanceStats {
  reviews: number
  approvals: number
  approvalRate: number
}

export type MobileModalKey = 'activity' | 'privacy' | 'account'
export type AdminView = 'signature' | 'privacy'
export type AdminPrivacyView = 'list' | 'password' | 'history'
export type PrivacyView = 'list' | 'pin' | 'devices' | 'data'
