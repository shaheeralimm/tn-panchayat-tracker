"use client"
import { signIn, signOut } from "next-auth/react"
import { ShieldCheck } from "lucide-react"
import { CARD } from "./theme"

export function SignOutButton() {
  return (
    <button type="button" onClick={() => signOut({ callbackUrl: "/admin" })} className="px-3 py-1.5 rounded-lg border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-high transition-colors">
      Sign out
    </button>
  )
}

export function AdminSignIn({ signedInAs }: { signedInAs: string | null }) {
  return (
    <div className="max-w-md mx-auto px-margin py-space-xl">
      <div className={`${CARD} p-space-xl text-center flex flex-col items-center gap-space-md`}>
        <span className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center"><ShieldCheck className="size-7 text-primary" /></span>
        <h1 className="font-display text-headline-md text-on-surface">Panchayat Admin Portal</h1>
        {signedInAs ? (
          <>
            <p className="text-body-md text-error">{signedInAs} is not an admin for this site.</p>
            <SignOutButton />
          </>
        ) : (
          <>
            <p className="text-body-md text-on-surface-variant">Only approved panchayat officials can sign in.</p>
            <button type="button" onClick={() => signIn("google", { callbackUrl: "/admin" })} className="px-space-lg py-2.5 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors">
              Continue with Google
            </button>
          </>
        )}
      </div>
    </div>
  )
}
