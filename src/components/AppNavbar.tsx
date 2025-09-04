"use client";

import {
  BookOpenIcon,
  BrainCircuitIcon,
  FileSlidersIcon,
  LogOut,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { UserAvatar } from "./userAvatar";
import { useParams, usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { User } from "next-auth";

// Define the links that will appear in the navbar for a logged-in user
const navLinks = [
  { name: "Questions", href: "questions", Icon: BookOpenIcon },
  { name: "Resume", href: "resume", Icon: FileSlidersIcon },
];

// Define the props to accept a user object from NextAuth.js
type AppNavbarProps = {
  user: Pick<User, "name" | "image">;
};

export function AppNavbar({ user }: AppNavbarProps) {
  const { jobInfoId } = useParams();
  const pathName = usePathname();
  const router = useRouter();

  async function handleLogout() {
    // Smooth client-side redirect to the landing page after logout
    const data = await signOut({ redirect: false, callbackUrl: "/" });
    router.push(data?.url ?? "/");
  }

  return (
    <nav className="h-16 border-b">
      <div className="container flex h-full items-center justify-between">
        {/* Brand always goes to landing */}
        <Link href="/" className="flex items-center gap-2" aria-label="Go to landing page">
          <BrainCircuitIcon className="size-8 text-primary" />
          <span className="text-xl font-bold">PrepAi</span>
        </Link>

        <div className="flex items-center gap-4">
          {/* Show nav links only on specific job page */}
          {typeof jobInfoId === "string" &&
            navLinks.map(({ name, href, Icon }) => {
              const hrefPath = `/app/job-infos/${jobInfoId}/${href}`;
              return (
                <Button
                  variant={pathName === hrefPath ? "secondary" : "ghost"}
                  key={name}
                  asChild
                  className="cursor-pointer max-sm:hidden"
                >
                  <Link href={hrefPath} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {name}
                  </Link>
                </Button>
              );
            })}

          <DropdownMenu>
            <DropdownMenuTrigger aria-label="User menu">
              <UserAvatar user={user} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
