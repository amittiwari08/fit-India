import { useMemo } from "react";
import { Sparkles, Lightbulb, AlertTriangle, CheckCircle2, Zap } from "lucide-react";
import type { FoodEntry, ActivityEntry } from "@/types";

type Insight = {
  id: string;
  tone: "good" | "warn" | "tip" | "boost";
  title: string;
  message: string;
};

const toneStyles: Record<Insight["tone"], { wrap: string; icon: string; Icon: React.ElementType }> = {
  good: {
    wrap: "bg-primary/10 border-primary/20",
    icon: "bg-primary text-primary-foreground",
    Icon: CheckCircle2,
  },
  warn: {
    wrap: "bg-accent/10 border-accent/20",
    icon: "bg-accent text-accent-foreground",
    Icon: AlertTriangle,
  },
  tip: {
    wrap: "bg-secondary border-border",
    icon: "bg-foreground/80 text-background",
    Icon: Lightbulb,
  },
  boost: {
    wrap: "bg-primary/10 border-primary/20",
    icon: "bg-gradient-primary text-primary-foreground",
    Icon: Zap,
  },
};

interface Props {
  todayFoods: FoodEntry[];
  todayActivities: ActivityEntry[];
  consumed: number;
  burned: number;
  limit: number;
  burnTarget: number;
}

const SmartInsights = ({
  todayFoods,
  todayActivities,
  consumed,
  burned,
  limit,
  burnTarget,
}: Props) => {
  const insights = useMemo<Insight[]>(() => {
    const out: Insight[] = [];
    const hour = new Date().getHours();
    const remaining = limit - consumed;
    const burnRatio = burned / Math.max(1, burnTarget);
    const intakeRatio = consumed / Math.max(1, limit);

    // Meal timing
    const mealTypes = new Set(todayFoods.map((f) => f.mealType));
    if (hour >= 10 && !mealTypes.has("breakfast")) {
      out.push({
        id: "no-breakfast",
        tone: "tip",
        title: "Skipped breakfast?",
        message: "A balanced morning meal stabilizes energy. Try logging one before noon.",
      });
    }
    if (hour >= 14 && !mealTypes.has("lunch") && consumed > 0) {
      out.push({
        id: "no-lunch",
        tone: "warn",
        title: "Lunch is missing",
        message: "You haven't logged lunch yet — refuel to keep your metabolism steady.",
      });
    }

    // Calorie balance
    if (intakeRatio > 1.1) {
      out.push({
        id: "over-limit",
        tone: "warn",
        title: `${consumed - limit} kcal over goal`,
        message: "A short 20-min walk could rebalance your day.",
      });
    } else if (intakeRatio >= 0.85 && intakeRatio <= 1.05) {
      out.push({
        id: "on-track",
        tone: "good",
        title: "Right on target",
        message: `You're within ${Math.abs(remaining)} kcal of your daily goal. Great pacing!`,
      });
    } else if (intakeRatio < 0.5 && hour >= 18) {
      out.push({
        id: "under-eating",
        tone: "tip",
        title: "Low intake today",
        message: `${remaining} kcal still available — under-eating can stall progress.`,
      });
    }

    // Activity
    if (burnRatio >= 1) {
      out.push({
        id: "burn-hit",
        tone: "boost",
        title: "Burn target smashed 🔥",
        message: "You've hit your daily burn — recovery and hydration matter now.",
      });
    } else if (burnRatio < 0.3 && hour >= 16) {
      out.push({
        id: "move-more",
        tone: "tip",
        title: "Get moving",
        message: `Only ${burned} kcal burned. A 15-min walk adds ~80 kcal.`,
      });
    }

    // Variety nudge
    if (todayFoods.length >= 3 && mealTypes.size === 1) {
      out.push({
        id: "variety",
        tone: "tip",
        title: "Mix up your meals",
        message: "All your entries share one meal type — variety improves nutrition tracking.",
      });
    }

    // Default if nothing else
    if (out.length === 0 && todayFoods.length + todayActivities.length > 0) {
      out.push({
        id: "good-start",
        tone: "good",
        title: "Good start today",
        message: "Keep logging your meals and activities to see more insights.",
      });
    } else if (out.length === 0) {
      out.push({
        id: "start",
        tone: "tip",
        title: "Log your first entry",
        message: "Smart insights appear as you track meals and activities throughout the day.",
      });
    }

    return out.slice(0, 3);
  }, [todayFoods, todayActivities, consumed, burned, limit, burnTarget]);

  return (
    <section className="ft-card p-5 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Personalized
          </p>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Smart Insights
          </h2>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full bg-primary/10 text-primary">
          Live
        </span>
      </div>
      <ul className="space-y-3">
        {insights.map((i) => {
          const s = toneStyles[i.tone];
          const Icon = s.Icon;
          return (
            <li
              key={i.id}
              className={`flex items-start gap-3 p-3 rounded-2xl border ${s.wrap} animate-fade-in-up`}
            >
              <div className={`h-9 w-9 shrink-0 rounded-xl grid place-items-center ${s.icon}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight">{i.title}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-snug">{i.message}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default SmartInsights;
