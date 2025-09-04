import { QuestionDifficulty } from "@prisma/client";

export function formatQuestionDifficulty(difficulty: QuestionDifficulty) {
  switch (difficulty) {
    case "easy":
      return "Easy";
    case "medium":
      return "Medium";
    case "hard":
      return "Hard";
    default:
     const exhaustiveCheck: never = difficulty;
     return exhaustiveCheck;
  }
}