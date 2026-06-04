import { useMemo } from "react";
import { useAppContext } from "@/context/AppContext";
import { getMotivationalMessage, mealColors, mealIcons } from "@/data/assets";
import CalorieRing from "@/components/CalorieRing";
import CaloriesChart from "@/components/CaloriesChart";
import SmartInsights from "@/components/SmartInsights";
import StreakTracker from "@/components/StreakTracker";
import { Flame, UtensilsCrossed, Dumbbell, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

import { entryDayKey, todayKey } from "@/lib/date";

const Dashboard = () => {
  const { user, allFoodLogs, allActivityLogs } = useAppContext();
  const today = todayKey();

  const todayFoods = useMemo(
    () => allFoodLogs.filter((f) => entryDayKey(f.createdAt ?? f.date) === today),
    [allFoodLogs, today],
  );
  const todayActivities = useMemo(
    () => allActivityLogs.filter((a) => entryDayKey(a.createdAt ?? a.date) === today),
    [allActivityLogs, today],
  );

  const consumed = todayFoods.reduce((s, f) => s + f.calories, 0);
  const burned = todayActivities.reduce((s, a) => s + a.calories, 0);
  const activeMin = todayActivities.reduce((s, a) => s + a.duration, 0);
  const limit = user?.dailyCalorieIntake ?? 2000;
  const burnTarget = user?.dailyCalorieBurn ?? 400;

  const motivation = getMotivationalMessage(consumed, activeMin, limit);

  return (
    <div className="space-y-6 pb-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero text-primary-foreground p-6 lg:p-8 shadow-card animate-fade-in-up">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="relative flex flex-col lg:flex-row items-center gap-8">
          <CalorieRing consumed={consumed} limit={limit} burned={burned} />
          <div className="flex-1 text-center lg:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-white/80">
              Hi, {user?.username ?? "athlete"}
            </p>
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mt-2">
              {motivation.emoji} {motivation.text}
            </h1>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <HeroStat label="Eaten" value={consumed} unit="kcal" />
              <HeroStat label="Burned" value={burned} unit="kcal" />
              <HeroStat label="Active" value={activeMin} unit="min" />
            </div>
          </div>
        </div>
      </div>

      {/* Streak tracker — unique feature */}
      <StreakTracker foodLogs={allFoodLogs} activityLogs={allActivityLogs} />

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Burn target"
          value={`${burned} / ${burnTarget}`}
          suffix="kcal"
          icon={Flame}
          accent
          progress={Math.min(1, burned / Math.max(1, burnTarget))}
        />
        <StatCard
          label="Meals today"
          value={String(todayFoods.length)}
          suffix="logged"
          icon={UtensilsCrossed}
          progress={Math.min(1, todayFoods.length / 4)}
        />
      </div>

      {/* Smart insights — unique feature */}
      <SmartInsights
        todayFoods={todayFoods}
        todayActivities={todayActivities}
        consumed={consumed}
        burned={burned}
        limit={limit}
        burnTarget={burnTarget}
      />

      {/* Weekly chart */}
      <section className="ft-card p-5 lg:p-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Last 7 days
            </p>
            <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Calorie balance
            </h2>
          </div>
        </div>
        <CaloriesChart />
      </section>

      {/* Recent meals */}
      <section className="ft-card p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold tracking-tight">Today's meals</h2>
          <Link to="/food" className="text-sm font-bold text-primary hover:underline">
            View all →
          </Link>
        </div>
        {todayFoods.length === 0 ? (
          <EmptyHint
            icon={UtensilsCrossed}
            title="Nothing logged yet"
            description="Add your first meal to start tracking."
            ctaTo="/food"
            ctaLabel="Log a meal"
          />
        ) : (
          <ul className="space-y-2">
            {todayFoods.slice(0, 4).map((food) => {
              const Icon = mealIcons[food.mealType];
              return (
                <li
                  key={food.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary/60"
                >
                  <div
                    className={`h-10 w-10 rounded-xl grid place-items-center ${mealColors[food.mealType]}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate">{food.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{food.mealType}</p>
                  </div>
                  <p className="font-extrabold tabular-nums">{food.calories} kcal</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Recent activity */}
      <section className="ft-card p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold tracking-tight">Today's activity</h2>
          <Link to="/activity" className="text-sm font-bold text-primary hover:underline">
            View all →
          </Link>
        </div>
        {todayActivities.length === 0 ? (
          <EmptyHint
            icon={Dumbbell}
            title="No workouts yet"
            description="Move to feel great. Log a quick activity."
            ctaTo="/activity"
            ctaLabel="Log activity"
          />
        ) : (
          <ul className="space-y-2">
            {todayActivities.slice(0, 4).map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-secondary/60"
              >
                <div className="h-10 w-10 rounded-xl bg-gradient-warm text-accent-foreground grid place-items-center">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.duration} min</p>
                </div>
                <p className="font-extrabold tabular-nums text-accent">-{a.calories} kcal</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

const HeroStat = ({ label, value, unit }: { label: string; value: number; unit: string }) => (
  <div className="rounded-2xl bg-white/15 backdrop-blur-sm px-3 py-3 text-center">
    <p className="text-[10px] uppercase tracking-widest text-white/80 font-bold">{label}</p>
    <p className="text-2xl font-extrabold mt-1 leading-none">
      {value.toLocaleString()}
    </p>
    <p className="text-[10px] text-white/80 mt-1">{unit}</p>
  </div>
);

const StatCard = ({
  label,
  value,
  suffix,
  icon: Icon,
  accent,
  progress,
}: {
  label: string;
  value: string;
  suffix: string;
  icon: React.ElementType;
  accent?: boolean;
  progress: number;
}) => (
  <div className="ft-card p-5">
    <div className="flex items-center justify-between mb-3">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div
        className={`h-9 w-9 rounded-xl grid place-items-center ${
          accent ? "bg-gradient-warm" : "bg-gradient-primary"
        } text-primary-foreground`}
      >
        <Icon className="h-4 w-4" />
      </div>
    </div>
    <p className="text-2xl font-extrabold tracking-tight">
      {value} <span className="text-sm font-medium text-muted-foreground">{suffix}</span>
    </p>
    <div className="mt-3 h-1.5 bg-secondary rounded-full overflow-hidden">
      <div
        className={`h-full ${accent ? "bg-gradient-warm" : "bg-gradient-primary"} transition-all duration-700`}
        style={{ width: `${Math.min(100, progress * 100)}%` }}
      />
    </div>
  </div>
);

const EmptyHint = ({
  icon: Icon,
  title,
  description,
  ctaTo,
  ctaLabel,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  ctaTo: string;
  ctaLabel: string;
}) => (
  <div className="text-center py-8">
    <div className="h-14 w-14 mx-auto rounded-2xl bg-secondary grid place-items-center text-muted-foreground">
      <Icon className="h-7 w-7" />
    </div>
    <p className="font-bold mt-3">{title}</p>
    <p className="text-sm text-muted-foreground">{description}</p>
    <Link
      to={ctaTo}
      className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground font-bold text-sm shadow-soft"
    >
      {ctaLabel}
    </Link>
  </div>
);

export default Dashboard;
