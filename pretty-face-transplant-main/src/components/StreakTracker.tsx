import { useMemo } from "react";
import { Flame } from "lucide-react";
import type { FoodEntry, ActivityEntry } from "@/types";
import { entryDayKey, localDayKey } from "@/lib/date";

interface Props {
  foodLogs: FoodEntry[];
  activityLogs: ActivityEntry[];
}

const dayKey = (d: Date) => localDayKey(d);

const StreakTracker = ({ foodLogs, activityLogs }: Props) => {
  const { streak, last7 } = useMemo(() => {
    const activeDays = new Set<string>();
    [...foodLogs, ...activityLogs].forEach((entry) => {
      const k = entryDayKey(entry.createdAt ?? entry.date);
      if (k) activeDays.add(k);
    });

    // Calculate consecutive streak ending today (or yesterday)
    let count = 0;
    const cursor = new Date();
    // If today not active but yesterday is, start from yesterday
    if (!activeDays.has(dayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
      if (!activeDays.has(dayKey(cursor))) {
        return { streak: 0, last7: buildLast7(activeDays) };
      }
    }
    while (activeDays.has(dayKey(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return { streak: count, last7: buildLast7(activeDays) };
  }, [foodLogs, activityLogs]);

  const message =
    streak === 0
      ? "Start your streak today"
      : streak < 3
      ? "Nice start — keep it going!"
      : streak < 7
      ? "You're building a habit 💪"
      : "On fire! Consistency unlocked 🔥";

  return (
    <div className="ft-card p-5 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/15 rounded-full blur-3xl" />
      <div className="relative flex items-center gap-4">
        <div
          className={`h-16 w-16 shrink-0 rounded-2xl grid place-items-center ${
            streak > 0 ? "bg-gradient-warm" : "bg-secondary"
          } text-accent-foreground shadow-soft`}
        >
          <Flame className={`h-8 w-8 ${streak > 0 ? "" : "text-muted-foreground"}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Logging streak
          </p>
          <p className="text-3xl font-extrabold tracking-tight leading-none mt-1">
            {streak}
            <span className="text-sm font-bold text-muted-foreground ml-1">
              {streak === 1 ? "day" : "days"}
            </span>
          </p>
          <p className="text-xs text-muted-foreground mt-1 truncate">{message}</p>
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-1">
        {last7.map((d) => (
          <div key={d.key} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className={`h-7 w-full rounded-lg transition-all ${
                d.active
                  ? "bg-gradient-warm shadow-soft"
                  : "bg-secondary"
              }`}
              title={d.key}
            />
            <span className="text-[10px] font-bold text-muted-foreground">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const buildLast7 = (activeDays: Set<string>) => {
  const labels = ["S", "M", "T", "W", "T", "F", "S"];
  const arr: { key: string; label: string; active: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    arr.push({ key, label: labels[d.getDay()], active: activeDays.has(key) });
  }
  return arr;
};

export default StreakTracker;
