import { useEffect, useMemo, useState } from "react";
import { Wallet, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { localDayKey } from "@/lib/date";

interface Expense {
  id: string;
  meal: string;
  amount: number;
  dayKey: string; // YYYY-MM-DD local
  createdAt: string;
}

const STORAGE_KEY = "fittrack_meal_budget_v1";
const BUDGET_KEY = "fittrack_meal_budget_amount_v1";

const startOfWeekKeys = () => {
  const now = new Date();
  const day = now.getDay(); // 0 Sun .. 6 Sat
  const monday = new Date(now);
  // Treat Monday as week start
  const diff = day === 0 ? -6 : 1 - day;
  monday.setDate(now.getDate() + diff);
  const keys: { key: string; label: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    keys.push({
      key: localDayKey(d),
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
    });
  }
  return keys;
};

const BudgetPlannerPage = () => {
  const [budget, setBudget] = useState<number>(() => {
    const raw = localStorage.getItem(BUDGET_KEY);
    return raw ? Number(raw) : 700;
  });
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as Expense[];
    } catch {
      return [];
    }
  });
  const [meal, setMeal] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(BUDGET_KEY, String(budget));
  }, [budget]);

  const week = useMemo(() => startOfWeekKeys(), []);
  const weekKeys = new Set(week.map((w) => w.key));

  const weekExpenses = useMemo(
    () => expenses.filter((e) => weekKeys.has(e.dayKey)),
    [expenses, weekKeys],
  );
  const spent = weekExpenses.reduce((s, e) => s + e.amount, 0);
  const remaining = budget - spent;
  const dailyAvg = spent / 7;
  const projection = dailyAvg * 7;
  const overBudget = remaining < 0;

  const byDay = week.map((w) => ({
    ...w,
    total: weekExpenses
      .filter((e) => e.dayKey === w.key)
      .reduce((s, e) => s + e.amount, 0),
  }));
  const maxDay = Math.max(1, ...byDay.map((d) => d.total));

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!meal.trim() || !Number.isFinite(amt) || amt <= 0) return;
    const newExp: Expense = {
      id: crypto.randomUUID(),
      meal: meal.trim(),
      amount: amt,
      dayKey: localDayKey(new Date()),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExp, ...prev]);
    setMeal("");
    setAmount("");
  };

  const removeExpense = (id: string) =>
    setExpenses((prev) => prev.filter((e) => e.id !== id));

  const pct = Math.min(100, (spent / Math.max(1, budget)) * 100);

  return (
    <div className="space-y-6 pb-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero text-primary-foreground p-6 lg:p-8 shadow-card animate-fade-in-up">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">
            This week
          </p>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mt-2 flex items-center gap-2">
            <Wallet className="h-7 w-7" /> Diet Budget
          </h1>

          <div className="mt-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/80 font-bold">Spent</p>
              <p className="text-4xl font-extrabold leading-none mt-1 tabular-nums">
                ₹{spent.toFixed(0)}
              </p>
              <p className="text-xs text-white/85 mt-1">of ₹{budget} weekly budget</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-white/80 font-bold">
                {overBudget ? "Over by" : "Left"}
              </p>
              <p className="text-2xl font-extrabold tabular-nums">
                ₹{Math.abs(remaining).toFixed(0)}
              </p>
            </div>
          </div>

          <div className="mt-4 h-2.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Budget setter & insight */}
      <div className="grid grid-cols-2 gap-4">
        <div className="ft-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            Weekly budget
          </p>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-lg">₹</span>
            <input
              type="number"
              min={0}
              value={budget}
              onChange={(e) => setBudget(Math.max(0, Number(e.target.value) || 0))}
              className="flex-1 bg-transparent border-b-2 border-border focus:border-primary outline-none text-2xl font-extrabold tabular-nums py-1"
            />
          </div>
        </div>
        <div className="ft-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            Daily average
          </p>
          <p className="text-2xl font-extrabold tabular-nums">
            ₹{dailyAvg.toFixed(0)}
          </p>
          <p className="text-xs mt-1 flex items-center gap-1 font-bold">
            {projection > budget ? (
              <span className="text-accent flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5" /> Trending over
              </span>
            ) : (
              <span className="text-primary flex items-center gap-1">
                <TrendingDown className="h-3.5 w-3.5" /> On track
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Daily bars */}
      <section className="ft-card p-5 lg:p-6">
        <h2 className="text-xl font-extrabold tracking-tight mb-4">Spending by day</h2>
        <div className="flex items-end justify-between gap-2 h-32">
          {byDay.map((d) => (
            <div key={d.key} className="flex-1 flex flex-col items-center gap-2 h-full">
              <div className="flex-1 w-full flex items-end">
                <div
                  className={`w-full rounded-lg transition-all ${
                    d.total > 0 ? "bg-gradient-primary" : "bg-secondary"
                  }`}
                  style={{ height: `${(d.total / maxDay) * 100}%`, minHeight: 4 }}
                  title={`${d.label}: ₹${d.total.toFixed(0)}`}
                />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Add expense */}
      <section className="ft-card p-5 lg:p-6">
        <h2 className="text-xl font-extrabold tracking-tight mb-4">Log a meal expense</h2>
        <form onSubmit={addExpense} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-3">
          <input
            placeholder="What did you eat? (e.g. Salad bowl)"
            value={meal}
            onChange={(e) => setMeal(e.target.value)}
            className="px-4 py-3 rounded-xl bg-secondary border border-transparent focus:border-primary outline-none font-semibold"
          />
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="₹ Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="px-4 py-3 rounded-xl bg-secondary border border-transparent focus:border-primary outline-none font-semibold w-full sm:w-32 tabular-nums"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-soft"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>

        {weekExpenses.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center mt-6 py-6">
            No expenses logged this week yet.
          </p>
        ) : (
          <ul className="mt-5 space-y-2">
            {weekExpenses.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-secondary/60"
              >
                <div className="h-9 w-9 rounded-xl bg-background grid place-items-center">
                  <Wallet className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate">{e.meal}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(e.createdAt).toLocaleDateString("en-US", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
                <p className="font-extrabold tabular-nums">₹{e.amount.toFixed(0)}</p>
                <button
                  onClick={() => removeExpense(e.id)}
                  className="h-8 w-8 grid place-items-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default BudgetPlannerPage;
