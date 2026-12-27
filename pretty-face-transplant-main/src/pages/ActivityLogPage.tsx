import { useMemo, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { api, errorMessage } from "@/lib/api";
import { todayKey } from "@/lib/date";
import { quickActivities } from "@/data/assets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dumbbell, Flame, Plus, Timer, Trash2, X } from "lucide-react";
import { toast } from "sonner";

const ActivityLogPage = () => {
  const { user, allActivityLogs, setAllActivityLogs } = useAppContext();
  const weight = user?.weight && user.weight > 0 ? user.weight : 70;

  const [open, setOpen] = useState(false);
  const [activity, setActivity] = useState(quickActivities[0]);
  const [duration, setDuration] = useState<number | "">(30);
  const [customName, setCustomName] = useState("");
  const [saving, setSaving] = useState(false);

  const today = todayKey();
  const todayActs = useMemo(
    () => allActivityLogs.filter((a) => a.date === today),
    [allActivityLogs, today],
  );
  const burned = todayActs.reduce((s, a) => s + a.calories, 0);
  const totalMin = todayActs.reduce((s, a) => s + a.duration, 0);

  const calcCalories = (rate: number, mins: number) =>
    Math.round((rate * weight * mins) / 60);

  const estimated =
    duration === "" ? 0 : calcCalories(activity.rate, Number(duration));

  const openWith = (preset?: typeof quickActivities[number]) => {
    if (preset) setActivity(preset);
    setCustomName("");
    setDuration(30);
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!duration) return;
    setSaving(true);
    try {
      const name = customName.trim() || activity.name;
      const entry = await api.activities.create({
        name,
        duration: Number(duration),
        calories: calcCalories(activity.rate, Number(duration)),
        date: todayKey(),
      });
      setAllActivityLogs((prev) => [...prev, entry]);
      toast.success("Activity logged");
      setOpen(false);
    } catch (error) {
      toast.error(errorMessage(error, "Could not save activity"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.activities.remove(id);
      setAllActivityLogs((prev) => prev.filter((a) => a.id !== id));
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
          <h1 className="text-3xl font-extrabold tracking-tight">Activity log</h1>
        </div>
        <Button
          onClick={() => openWith()}
          className="h-12 px-5 rounded-xl bg-gradient-warm text-accent-foreground font-bold shadow-ring"
        >
          <Plus className="h-4 w-4 mr-2" /> Add
        </Button>
      </header>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="ft-card p-5">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
            <Flame className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-wider">Burned</p>
          </div>
          <p className="text-3xl font-extrabold text-accent">
            {burned.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground mt-1">kcal today</p>
        </div>
        <div className="ft-card p-5">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
            <Timer className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-wider">Active</p>
          </div>
          <p className="text-3xl font-extrabold">{totalMin}</p>
          <p className="text-xs text-muted-foreground mt-1">minutes today</p>
        </div>
      </div>

      {/* Quick add */}
      <section className="ft-card p-5">
        <h2 className="text-lg font-extrabold tracking-tight mb-4">Quick start</h2>
        <div className="grid grid-cols-3 gap-3">
          {quickActivities.map((q) => (
            <button
              key={q.name}
              onClick={() => openWith(q)}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition"
            >
              <span className="text-3xl">{q.emoji}</span>
              <span className="text-xs font-bold text-center">{q.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Today entries */}
      <section className="ft-card p-5">
        <h2 className="text-lg font-extrabold tracking-tight mb-4">Today's sessions</h2>
        {todayActs.length === 0 ? (
          <div className="text-center py-8">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-secondary grid place-items-center text-muted-foreground">
              <Dumbbell className="h-7 w-7" />
            </div>
            <p className="font-bold mt-3">No activity logged yet</p>
            <p className="text-sm text-muted-foreground">Pick a quick start above.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {todayActs.map((a) => (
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
                <p className="font-extrabold text-accent tabular-nums">-{a.calories}</p>
                <button
                  onClick={() => remove(a.id)}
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

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end lg:place-items-center bg-foreground/40 backdrop-blur-sm p-0 lg:p-4 animate-fade-in-up">
          <div className="w-full lg:max-w-md ft-card p-6 rounded-t-3xl lg:rounded-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-extrabold tracking-tight">Log activity</h3>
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
                  Type
                </Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {quickActivities.map((q) => {
                    const active = activity.name === q.name;
                    return (
                      <button
                        key={q.name}
                        type="button"
                        onClick={() => setActivity(q)}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition ${
                          active
                            ? "border-primary bg-primary/5"
                            : "border-border bg-card"
                        }`}
                      >
                        <span className="text-xl">{q.emoji}</span>
                        <span className="text-[10px] font-bold">{q.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Custom name (optional)
                </Label>
                <Input
                  placeholder={activity.name}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="h-12 mt-1.5"
                />
              </div>

              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Duration (min)
                </Label>
                <Input
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1440}
                  step={1}
                  value={duration}
                  onChange={(e) =>
                    setDuration(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  className="h-12 mt-1.5"
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-warm text-accent-foreground">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-90">
                    Estimated burn
                  </p>
                  <p className="text-2xl font-extrabold">{estimated} kcal</p>
                </div>
                <Flame className="h-8 w-8" />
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

export default ActivityLogPage;
