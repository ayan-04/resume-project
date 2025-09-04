import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import prisma from "@/lib/db";
import { AuthOptions } from "next-auth";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  // ADD THIS NEW SESSION CONFIGURATION
  session: {
    strategy: "jwt",
  },
  // ADD THIS NEW CALLBACKS SECTION
  callbacks: {
    async jwt({ token, user }) {
      // When a user signs in, add their ID to the token
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      // Add the user ID from the token to the final session object
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};