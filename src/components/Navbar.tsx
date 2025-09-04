// components/Navbar.tsx
"use client";

import Link from "next/link";
import { BrainCircuitIcon } from "lucide-react";
import { AuthButtons } from "@/components/AuthButtons";

export function Navbar() {
  return (
    <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container">
        <div className="flex justify-between items-center h-16">
          {/* Brand always to landing */}
          <Link href="/" className="flex items-center gap-2" aria-label="Go to landing page">
            <BrainCircuitIcon className="size-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">PrepAI</h1>
          </Link>

          {/* Landing section links */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/#features" className="text-foreground/70 hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="/#how-it-works" className="text-foreground/70 hover:text-foreground transition-colors">
              How it Works
            </Link>
            <Link href="/#testimonials" className="text-foreground/70 hover:text-foreground transition-colors">
              Reviews
            </Link>
            <Link href="/#cta" className="text-foreground/70 hover:text-foreground transition-colors">
              Get Started
            </Link>
          </div>

          {/* Auth actions */}
          <div className="flex items-center gap-2">
            <AuthButtons />
          </div>
        </div>
      </div>
    </nav>
  );
}
