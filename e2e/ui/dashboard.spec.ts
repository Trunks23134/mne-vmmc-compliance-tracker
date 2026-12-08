import { test, expect } from '@playwright/test'
import { TEST_ACCOUNTS, login, visibleText } from './helpers'

test.describe('Dashboard', () => {
  test('staff dashboard loads its cards instead of staying on the skeleton', async ({ page }) => {
    await login(page, { ...TEST_ACCOUNTS.staff, portal: 'staff' })
    await expect(page).toHaveURL(/\/dashboard/)

    // Plain STAFF does not receive unit-head aggregate cards; this card appears after overview resolves.
    await expect(visibleText(page, /registry cycle refresh/i)).toBeVisible()
  })

  test('notification bell marks a mocked unread notice read exactly once', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('vmmc_session', JSON.stringify({
        accessToken: 'mock-token',
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        mfaVerified: true,
        user: {
          id: 'mock-staff-id',
          employeeId: 'VMMC-25-0021',
          fullName: 'Mock Staff',
          jobTitle: 'Radiologist',
          email: 'staff@example.test',
          role: 'STAFF',
          departmentId: 'mock-department-id',
        },
      }))
    })

    let markReadCalls = 0
    await page.route('**/api/**', async route => {
      const request = route.request()
      const url = request.url()
      if (url.endsWith('/me/notifications') && request.method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([{
            id: 'mock-notification',
            status: 'SENT',
            sentAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            eventType: 'WARNING',
            eventSubtype: 'FIRST_REMINDER',
            severity: 1,
            message: 'Mock clearance reminder',
          }]),
        })
        return
      }
      if (url.endsWith('/me/notifications/read') && request.method() === 'POST') {
        markReadCalls += 1
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ markedRead: true }) })
        return
      }
      if (url.endsWith('/dashboard/overview') && request.method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            role: 'staff',
            nextDue: null,
            department: { name: 'Radiology', code: 'RAD' },
            pendingActions: 'Complete Chest X-Ray screening',
          }),
        })
        return
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    })

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard')

    const bell = page.getByRole('button', { name: 'Notifications' }).and(page.locator(':visible')).first()
    await expect(bell.locator('span')).toBeVisible()
    await bell.click()
    await expect(visibleText(page, /mock clearance reminder/i)).toBeVisible()
    await expect(bell.locator('span')).toBeHidden()
    await bell.click()
    await bell.click()
    await expect.poll(() => markReadCalls).toBe(1)
  })

  test('admin dashboard shows hospital-wide figures', async ({ page }) => {
    await login(page, { ...TEST_ACCOUNTS.admin, portal: 'admin' })
    await expect(page).toHaveURL(/\/dashboard/)

    await expect(visibleText(page, /hospital compliance/i)).toBeVisible()
  })
})
