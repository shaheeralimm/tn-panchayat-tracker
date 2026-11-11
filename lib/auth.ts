import { getServerSession, type NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { isAdminEmail } from "@/lib/config"

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    // Only allow-listed emails can sign in at all; there are no public accounts.
    signIn: ({ user }) => isAdminEmail(user.email),
  },
  pages: { error: "/admin" },
}

/** For API routes and server pages: true only for a signed-in allow-listed admin. */
export async function isAdminSession(): Promise<boolean> {
  return isAdminEmail((await currentSession())?.user?.email)
}

/** Session lookup that treats a misconfigured auth (e.g. missing NEXTAUTH_SECRET) as signed out. */
export async function currentSession() {
  try {
    return await getServerSession(authOptions)
  } catch {
    return null
  }
}
