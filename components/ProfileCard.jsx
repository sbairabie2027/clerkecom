'use client'

import { UserProfile } from '@clerk/nextjs'
import { dark } from '@clerk/ui/themes'
import { Store } from 'lucide-react'
import { useAppContext } from '@/context/AppContext'

const ProfileCard = () => {
  const { isSeller } = useAppContext()

  return (
    <UserProfile
      appearance={{
        theme: dark,
      }}
      path="/profile"
      routing="path"
    >
      {isSeller && (
        <UserProfile.Link
          label="Seller Dashboard"
          url="/seller"
          labelIcon={<Store size={18} />}
        />
      )}
    </UserProfile>
  )
}

export default ProfileCard
