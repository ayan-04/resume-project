import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ReactNode } from "react"
import { AppNavbar } from "@/components/AppNavbar" // We will create this next

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session || !session.user) {
    return redirect("/") // Redirect to homepage if not logged in
  }

  return (
    <>
      <AppNavbar user={session.user} />
      {children}
    </>
  )
}