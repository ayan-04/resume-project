import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User } from "next-auth" // Import the User type from NextAuth

// Define the props to accept a user object with name and image
type UserAvatarProps = {
  user?: Pick<User, "name" | "image">
}

export function UserAvatar({ user }: UserAvatarProps) {
  return (
    <Avatar>
      {user?.image && <AvatarImage src={user.image} alt={user.name ?? ""} />}
      <AvatarFallback>
        {user?.name
          ?.split(" ")
          .map((n) => n[0])
          .join("")}
      </AvatarFallback>
    </Avatar>
  )
}