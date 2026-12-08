'use client'

import ProfileDesktopView from '@/components/ProfileDesktopView'
import ProfileMobileView from '@/components/ProfileMobileView'
import ProfileSharedModal from '@/components/ProfileSharedModal'
import { useProfileController } from '@/lib/useProfileController'

export default function Profile() {
  const controller = useProfileController()

  return (
    <div>
      <ProfileMobileView controller={controller} />
      <ProfileDesktopView controller={controller} />
      <ProfileSharedModal controller={controller} />
    </div>
  )
}
