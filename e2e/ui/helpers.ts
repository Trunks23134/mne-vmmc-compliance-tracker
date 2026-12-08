import type { Locator, Page } from '@playwright/test'

/** Synthetic UI fixtures; UI tests mock the REST API and never sign in to a real account. */
export const TEST_ACCOUNTS = {
  staff: { employeeId: 'VMMC-99-0001', password: 'test-password', fullName: 'Mock Staff' },
  admin: { employeeId: 'VMMC-99-0002', password: 'test-password', fullName: 'Mock Admin' },
} as const

/**
 * Exercises the two-step login UI against a mocked REST API. Both mobile and desktop breakpoint blocks exist in the DOM
 * simultaneously (see FRONTEND_STANDARDS.md §9's locator gotcha) — every selector here is
 * scoped to `:visible` so it targets whichever block the current viewport is actually showing.
 */
export async function login(page: Page, { employeeId, password, fullName, portal }: { employeeId: string; password: string; fullName: string; portal: 'staff' | 'admin' }) {
  const role = portal === 'admin' ? 'ADMIN' : 'STAFF'
  const user = {
    id: `mock-${role.toLowerCase()}-id`,
    employeeId,
    fullName,
    jobTitle: portal === 'admin' ? 'Medical Director' : 'Radiologist',
    email: `${role.toLowerCase()}@example.test`,
    role,
    departmentId: 'mock-department-id',
  }
  const trackerEntry = {
    employeeId,
    fullName,
    jobTitle: user.jobTitle,
    department: { id: 'mock-department-id', name: 'Radiology', code: 'RAD' },
    status: 'COMPLIANT',
    clinicalStatus: 'COMPLIANT',
    dueDate: '2027-01-01',
    cxrResult: 'CLEARED',
    genexpertResult: 'NOT_APPLICABLE',
    examDate: '2026-12-01',
  }

  await page.route('**/api/**', async route => {
    const request = route.request()
    const path = new URL(request.url()).pathname.replace(/^\/api/, '')
    let response: unknown = []

    if (path === '/auth/login') {
      response = { requiresEmailVerification: true, challengeId: 'a'.repeat(64), expiresInSeconds: 600 }
    } else if (path === '/auth/verify-login-otp') {
      const body = request.postDataJSON() as { code?: string }
      if (body.code !== '123456') {
        await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Invalid or expired verification code.' }) })
        return
      }
      response = {
        accessToken: 'mock-access-token',
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        mfaVerified: true,
        user,
      }
    } else if (path === '/dashboard/overview') {
      response = portal === 'admin'
        ? {
            role: 'admin',
            hospitalCompliance: { rate: 85, trendDelta: 2 },
            totalPersonnel: 20,
            criticalCases: 0,
            annualClearanceProgress: { rate: 85, monthlyBreakdown: [] },
          }
        : {
            role: 'staff',
            nextDue: null,
            department: { name: 'Radiology', code: 'RAD' },
            urgentActiveActions: 1,
            registryCompliance: 85,
            reportsVerifiedToday: 0,
            pendingActions: 'Complete annual screening',
            monthlyTrend: [],
          }
    } else if (path === '/me/profile') {
      response = { ...user, phone: null, birthDate: '1990-01-01' }
    } else if (path === '/me/privacy-settings') {
      response = { encryptRecords: true, shareAnalytics: false, telemetryLogging: true }
    } else if (path === '/me/performance-stats') {
      response = { reviews: 0, approvals: 0, approvalRate: 0 }
    } else if (path === '/me/signature' || path === '/monitoring/status') {
      response = null
    } else if (path === '/me/compliance-summary') {
      response = trackerEntry
    } else if (path === '/compliance/tracker') {
      response = [trackerEntry]
    } else if (path === '/departments') {
      response = [{ id: 'mock-department-id', name: 'Radiology', code: 'RAD' }]
    }

    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(response) })
  })

  await page.goto('/login')

  if (portal === 'admin') {
    await page.locator('button:visible', { hasText: /^ADMIN LOGIN$/i }).first().click()
  }

  await page.locator('input[placeholder="Enter ID number"]:visible').fill(employeeId)
  await page.locator('input[placeholder="Enter password"]:visible').fill(password)
  await page.locator('button:visible', { hasText: /log in/i }).first().click()

  await page.locator('input[autocomplete="one-time-code"]:visible').fill('123456')
  await page.locator('button:visible', { hasText: /verify code/i }).first().click()
  await page.waitForURL('**/dashboard')
}

/**
 * Every screen in this app renders both a mobile-native block and a tablet/desktop block
 * simultaneously (see FRONTEND_STANDARDS.md §9's locator gotcha) — only one is actually visible
 * per viewport, but plain `getByText(...).first()` picks whichever comes first in DOM order,
 * which is not necessarily the visible one. This intersects the text match with `:visible` first.
 */
export function visibleText(page: Page, text: string | RegExp): Locator {
  return page.getByText(text).and(page.locator(':visible')).first()
}
