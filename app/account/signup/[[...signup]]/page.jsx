import { Suspense } from 'react'
import { SignUp } from '@clerk/nextjs'
import { dark } from '@clerk/ui/themes'

export default function SignUpPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-800 px-4 py-12">
      <Suspense fallback={null}>
        <SignUp
          appearance={{
            theme: dark,
          }}
          path="/account/signup"
          routing="path"
          signInUrl="/account/signin"
          fallbackRedirectUrl="/profile"
        />
      </Suspense>
    </main>
  )
}
