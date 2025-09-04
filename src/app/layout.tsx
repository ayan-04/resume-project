import type { Metadata } from "next";
import { Outfit } from "next/font/google"; // Using Outfit font from the original project
import "./globals.css";
import Providers from "@/components/providers"; // Importing the new SessionProvider wrapper
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";

// Setup the Outfit font, to match the original project's style
const outfitSans = Outfit({
  variable: "--font-outfit-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PrepAI", // Updated title
  description: "AI-Powered Resume and Interview Preparation", // Updated description
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Updated body classes to use the Outfit font variable */}
      <body className={`${outfitSans.variable} antialiased font-sans`}>
        <Providers> {/* This wraps your app in the NextAuth.js SessionProvider */}
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableColorScheme
            disableTransitionOnChange
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}