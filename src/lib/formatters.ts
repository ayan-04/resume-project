import { ExperienceLevel } from "@prisma/client";

export function formatExperienceLevel(level: ExperienceLevel) {
  switch (level) {
    case "junior":
      return "Junior";
    case "mid_level":
      return "Mid-Level";
    case "senior":
      return "Senior";
    default:
     // This will help TypeScript ensure you've covered all cases
     const exhaustiveCheck: never = level;
     return exhaustiveCheck;
  }
}