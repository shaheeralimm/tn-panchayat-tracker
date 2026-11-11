"use client"

import { signIn, signOut } from "next-auth/react"
import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function AdminAuth({ signedInAs, signOutOnly }: { signedInAs?: string | null; signOutOnly?: boolean }) {
  if (signOutOnly)
    return <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/admin" })}>Sign out</Button>

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Card className="p-8 text-center space-y-4">
        <ShieldCheck className="h-10 w-10 text-brand mx-auto" />
        <h1 className="font-display text-2xl font-bold">Admin sign in</h1>
        {signedInAs ? (
          <>
            <p className="text-sm text-bad">{signedInAs} is not an admin for this site.</p>
            <Button variant="outline" onClick={() => signOut({ callbackUrl: "/admin" })}>Sign out</Button>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">Only approved panchayat admins can sign in.</p>
            <Button className="bg-brand hover:bg-brand-dark text-white" onClick={() => signIn("google", { callbackUrl: "/admin" })}>
              Continue with Google
            </Button>
          </>
        )}
      </Card>
    </div>
  )
}
