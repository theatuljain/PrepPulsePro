import type { ReportReason } from "@/types";

export const reportReasons: Record<ReportReason, string> = {
  question: "Wrong question",
  answer: "Wrong answer",
  solution: "No solution",
  format: "Formatting issue",
};
