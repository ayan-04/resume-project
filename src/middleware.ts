// This line imports the default, pre-built middleware from NextAuth.js
export { default } from "next-auth/middleware"

// This config object tells the middleware which routes it should protect.
export const config = { matcher: ["/app/:path*"] }