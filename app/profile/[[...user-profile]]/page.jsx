import { Suspense } from 'react'
import { SignOutButton } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ProfileCard from '@/components/ProfileCard'

export default async function ProfilePage() {
  const { userId } = await auth()

  if (!userId) {
    redirect('/account/signin')
  }

  return (
    <main className="min-h-screen bg-neutral-800 px-4 py-12">
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-8">
        <h1 className="text-2xl font-semibold text-gray-200">My Profile</h1>

        <Suspense fallback={null}>
          <ProfileCard />
        </Suspense>
        <div className='flex flex-row items-center gap-5 justify-between'>


          <Link
          href={'/'}
            type="button"
            className="bg-transparent text-rose-600 hover:bg-rose-600/5 font-medium px-10 py-2.5 transition"
          >
            home
          </Link>
          <SignOutButton redirectUrl="/account/signin">
            <button
              type="button"
              className="bg-transparent text-red-600 hover:bg-red-600/5 font-medium px-10 py-2.5 transition"
            >
              Logout
            </button>
          </SignOutButton>
        </div>
      </div>
    </main>
  )
}
