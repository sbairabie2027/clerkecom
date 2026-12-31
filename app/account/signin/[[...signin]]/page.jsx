import { Suspense } from 'react'
import { SignIn } from '@clerk/nextjs'
import { dark } from '@clerk/ui/themes'

export default function SignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-800 px-4 py-12">
      <Suspense fallback={null}>
        <SignIn
          appearance={{
            theme: dark,
          }}
          createTheme
          path="/account/signin"
          routing="path"
          signUpUrl="/account/signup"
          fallbackRedirectUrl="/profile"
        />
      </Suspense>
    </main>
  )
}
