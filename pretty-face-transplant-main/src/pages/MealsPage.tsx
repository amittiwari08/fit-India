import { useMemo } from "react";
import { useAppContext } from "@/context/AppContext";
import {
  conditionBoosters,
  conditionKey,
  filterMealsByDiet,
  goalCopy,
  mealIconMap,
  mealPlans,
  type Goal,
} from "@/data/wellness";
import { Sparkles, ChevronRight, HeartPulse, Salad } from "lucide-react";

const dietLabel: Record<string, string> = {
  veg: "Vegetarian",
  vegan: "Vegan",
  eggetarian: "Eggetarian",
  nonveg: "Non-veg",
};

const MealsPage = () => {
  const { user } = useAppContext();
  const goal: Goal = (user?.goal as Goal) ?? "maintain";
  const plan = mealPlans[goal];
  const meta = goalCopy[goal];
  const HeroIcon = meta.icon;
  const diet = user?.diet;
  const cond = conditionKey(user?.condition);
  const boosters = cond ? conditionBoosters[cond] ?? [] : [];

  const sections: Array<{ key: keyof typeof plan; label: string }> = [
    { key: "breakfast", label: "Breakfast" },
    { key: "lunch", label: "Lunch" },
    { key: "dinner", label: "Dinner" },
    { key: "snack", label: "Snack" },
  ];

  const filtered = useMemo(() => {
    return sections.reduce((acc, s) => {
      acc[s.key] = filterMealsByDiet(plan[s.key], diet);
      return acc;
    }, {} as typeof plan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, diet]);

  const totalKcal = useMemo(() => {
    const pickFirst = (arr: { kcal: number }[]) => arr[0]?.kcal ?? 0;
    return (
      pickFirst(filtered.breakfast) +
      pickFirst(filtered.lunch) +
      pickFirst(filtered.dinner) +
      pickFirst(filtered.snack)
    );
  }, [filtered]);

  return (
    <div className="space-y-6 pb-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero text-primary-foreground p-6 lg:p-8 shadow-card animate-fade-in-up">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">
            Personalized for you
          </p>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mt-2 flex items-center gap-2">
            <HeroIcon className="h-7 w-7" /> {meta.title}
          </h1>
          <p className="text-sm text-white/85 mt-2">{meta.tagline}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" /> ~{totalKcal} kcal/day
            </span>
            {diet && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold">
                <Salad className="h-3.5 w-3.5" /> {dietLabel[diet]}
              </span>
            )}
            {cond && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold capitalize">
                <HeartPulse className="h-3.5 w-3.5" /> {cond}
              </span>
            )}
          </div>
        </div>
      </div>

      {boosters.length > 0 && (
        <section className="ft-card p-5 lg:p-6 border-l-4 border-primary">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-accent/15 text-accent grid place-items-center">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Picks for your condition
              </p>
              <h2 className="text-xl font-extrabold tracking-tight capitalize">
                Best for {cond}
              </h2>
            </div>
          </div>
          <ul className="space-y-3">
            {boosters.map((m) => (
              <MealItem key={m.name} m={m} />
            ))}
          </ul>
        </section>
      )}

      {sections.map(({ key, label }) => {
        const Icon = mealIconMap[key];
        const items = filtered[key];
        return (
          <section key={key} className="ft-card p-5 lg:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Pick one
                </p>
                <h2 className="text-xl font-extrabold tracking-tight">{label}</h2>
              </div>
            </div>
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No matches for your diet — try updating your profile.
              </p>
            ) : (
              <ul className="space-y-3">
                {items.map((m) => (
                  <MealItem key={m.name} m={m} />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <p className="text-xs text-center text-muted-foreground px-4">
        Tailored by <strong className="text-foreground">{goal}</strong>
        {diet && <> · <strong className="text-foreground">{dietLabel[diet]}</strong></>}
        {cond && <> · <strong className="text-foreground capitalize">{cond}</strong></>}.
        Update from profile anytime. <ChevronRight className="inline h-3 w-3" />
      </p>
    </div>
  );
};

const MealItem = ({ m }: { m: { name: string; kcal: number; protein: number; tags: string[]; note: string } }) => (
  <li className="p-4 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="font-bold truncate">{m.name}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{m.note}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-extrabold tabular-nums">{m.kcal}</p>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
          kcal
        </p>
      </div>
    </div>
    <div className="flex items-center gap-2 mt-3 flex-wrap">
      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-primary/10 text-primary">
        {m.protein}g protein
      </span>
      {m.tags.map((t) => (
        <span
          key={t}
          className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-background border border-border text-muted-foreground"
        >
          {t}
        </span>
      ))}
    </div>
  </li>
);

export default MealsPage;
