import NextAuth from "next-auth"
import { authOptions } from "@/lib/auth" // <-- UPDATED IMPORT PATH

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }