import type { YogaPose } from "@/data/wellness";

const SECONDS_PER_ROUND = 80;

// Turns "2 min", "1 min/side" or "3 rounds" into seconds for the session timer.
export const poseSeconds = ({ duration }: Pick<YogaPose, "duration">) => {
  const amount = parseFloat(duration) || 1;
  if (duration.includes("round")) return amount * SECONDS_PER_ROUND;
  return amount * 60 * (duration.includes("/side") ? 2 : 1);
};

export const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
