import { useMemo, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { api, errorMessage } from "@/lib/api";
import { todayKey } from "@/lib/date";
import { mealColors, mealIcons, quickActivitiesFoodLog } from "@/data/assets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const FoodLogPage = () => {
  const { allFoodLogs, setAllFoodLogs } = useAppContext();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState<number | "">("");
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">(
    "breakfast",
  );
  const [saving, setSaving] = useState(false);

  const today = todayKey();
  const todayFoods = useMemo(
    () => allFoodLogs.filter((f) => f.date === today),
    [allFoodLogs, today],
  );
  const consumed = todayFoods.reduce((s, f) => s + f.calories, 0);

  const grouped = useMemo(() => {
    const g: Record<string, typeof todayFoods> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    };
    todayFoods.forEach((f) => g[f.mealType]?.push(f));
    return g;
  }, [todayFoods]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !calories) return;
    setSaving(true);
    try {
      const entry = await api.foods.create({
        name,
        calories: Number(calories),
        mealType,
        date: todayKey(),
      });
      setAllFoodLogs((prev) => [...prev, entry]);
      toast.success("Meal logged");
      setName("");
      setCalories("");
      setOpen(false);
    } catch (error) {
      toast.error(errorMessage(error, "Could not save meal"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.foods.remove(id);
      setAllFoodLogs((prev) => prev.filter((f) => f.id !== id));
      toast.success("Removed");
    } catch (error) {
      toast.error(errorMessage(error, "Could not remove"));
    }
  };

  return (
    <div className="space-y-6 pb-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Today
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">Food log</h1>
          <p className="text-muted-foreground mt-1">
            <span className="font-bold text-foreground">{consumed.toLocaleString()}</span> kcal
            consumed
          </p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="h-12 px-5 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-ring"
        >
          <Plus className="h-4 w-4 mr-2" /> Add
        </Button>
      </header>

      {/* Meal sections */}
      <div className="space-y-4">
        {(Object.keys(grouped) as Array<keyof typeof grouped>).map((mt) => {
          const items = grouped[mt];
          const total = items.reduce((s, f) => s + f.calories, 0);
          const Icon = mealIcons[mt];
          return (
            <section key={mt} className="ft-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`h-10 w-10 rounded-xl grid place-items-center ${mealColors[mt]}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-extrabold capitalize">{mt}</p>
                  <p className="text-xs text-muted-foreground">
                    {items.length} item{items.length === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="font-extrabold tabular-nums">{total} kcal</p>
              </div>
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground py-3 text-center">
                  Nothing yet. Tap “Add” to log a {mt} item.
                </p>
              ) : (
                <ul className="space-y-2">
                  {items.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-bold truncate">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.calories} kcal</p>
                      </div>
                      <button
                        onClick={() => remove(f.id)}
                        className="h-9 w-9 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end lg:place-items-center bg-foreground/40 backdrop-blur-sm p-0 lg:p-4 animate-fade-in-up">
          <div className="w-full lg:max-w-md ft-card p-6 rounded-t-3xl lg:rounded-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-extrabold tracking-tight">Log a meal</h3>
              <button
                onClick={() => setOpen(false)}
                className="h-9 w-9 rounded-lg grid place-items-center hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Meal type
                </Label>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {quickActivitiesFoodLog.map((m) => {
                    const active = mealType === m.name;
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => setMealType(m.name as typeof mealType)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-1 p-3 rounded-xl border-2 transition",
                          active
                            ? "border-primary bg-primary/5"
                            : "border-border bg-card hover:border-primary/40",
                        )}
                      >
                        <span className="text-2xl">{m.emoji}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider capitalize">
                          {m.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Food name
                </Label>
                <Input
                  required
                  placeholder="e.g. Avocado toast"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 mt-1.5"
                />
              </div>
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Calories
                </Label>
                <Input
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10000}
                  step={1}
                  placeholder="0"
                  value={calories}
                  onChange={(e) =>
                    setCalories(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  className="h-12 mt-1.5"
                />
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-ring"
              >
                {saving ? "Saving…" : "Add to log"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodLogPage;
