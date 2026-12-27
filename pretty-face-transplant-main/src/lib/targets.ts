import { ageRanges } from "@/data/assets";
import type { Gender, Goal } from "@/types";

// Daily calorie targets, shared by onboarding and the profile page.
export const recommendTargets = (age: number | undefined, goal: Goal, gender?: Gender) => {
  if (!age) return { intake: 2000, burn: 400 };
  const range = ageRanges.find((r) => age <= r.max) ?? ageRanges[ageRanges.length - 1];
  let intake = range.maintain;
  if (goal === "lose") intake -= 400;
  if (goal === "gain") intake += 300;
  if (gender === "female") intake -= 200;
  return { intake, burn: range.burn };
};
