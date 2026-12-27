import { useMemo, useState } from "react";
import { Wallet, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppContext } from "@/context/AppContext";
import { api, errorMessage } from "@/lib/api";
import { localDayKey, todayKey } from "@/lib/date";
import type { Expense } from "@/types";

const EXPENSES = ["expenses"];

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
  const { user, setUser } = useAppContext();
  const queryClient = useQueryClient();
  const [budgetInput, setBudgetInput] = useState(String(user?.weeklyBudget ?? 700));
  const [meal, setMeal] = useState("");
  const [amount, setAmount] = useState("");
  const budget = user?.weeklyBudget ?? 700;

  const { data: expenses = [], isPending, isError } = useQuery({
    queryKey: EXPENSES,
    queryFn: api.expenses.list,
  });

  const saveBudget = useMutation({
    mutationFn: (weeklyBudget: number) => api.me.update({ weeklyBudget }),
    onSuccess: (saved) => {
      setUser(saved);
      setBudgetInput(String(saved.weeklyBudget));
      toast.success("Budget saved");
    },
    onError: (error) => {
      setBudgetInput(String(budget));
      toast.error(errorMessage(error, "Could not save budget"));
    },
  });
  const create = useMutation({
    mutationFn: api.expenses.create,
    onSuccess: (entry) => {
      queryClient.setQueryData<Expense[]>(EXPENSES, (prev = []) => [...prev, entry]);
      setMeal("");
      setAmount("");
    },
    onError: (error) => toast.error(errorMessage(error, "Could not save expense")),
  });
  const remove = useMutation({
    mutationFn: api.expenses.remove,
    onSuccess: (_data, id) =>
      queryClient.setQueryData<Expense[]>(EXPENSES, (prev = []) => prev.filter((e) => e.id !== id)),
    onError: (error) => toast.error(errorMessage(error, "Could not remove")),
  });

  const week = startOfWeekKeys();
  const weekExpenses = useMemo(() => {
    const keys = new Set(startOfWeekKeys().map((w) => w.key));
    return expenses.filter((e) => keys.has(e.date)).reverse();
  }, [expenses]);
  const spent = weekExpenses.reduce((s, e) => s + e.amount, 0);
  const remaining = budget - spent;
  const daysSoFar = week.findIndex((w) => w.key === todayKey()) + 1;
  const dailyAvg = spent / daysSoFar;
  const projection = dailyAvg * 7;
  const overBudget = remaining < 0;

  const byDay = week.map((w) => ({
    ...w,
    total: weekExpenses
      .filter((e) => e.date === w.key)
      .reduce((s, e) => s + e.amount, 0),
  }));
  const maxDay = Math.max(1, ...byDay.map((d) => d.total));

  const commitBudget = () => {
    const next = Number(budgetInput);
    if (budgetInput.trim() === "" || !Number.isFinite(next) || next < 0) {
      setBudgetInput(String(budget));
    } else if (next !== budget) {
      saveBudget.mutate(next);
    }
  };

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!meal.trim() || !Number.isFinite(value) || value <= 0) return;
    create.mutate({ meal: meal.trim(), amount: value, date: todayKey() });
  };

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
              aria-label="Weekly budget"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              onBlur={commitBudget}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="flex-1 min-w-0 bg-transparent border-b-2 border-border focus:border-primary outline-none text-2xl font-extrabold tabular-nums py-1"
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
            disabled={create.isPending}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-soft"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>

        {weekExpenses.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center mt-6 py-6">
            {isPending
              ? "Loading your expenses…"
              : isError
              ? "Couldn't load your expenses. Please refresh."
              : "No expenses logged this week yet."}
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
                  onClick={() => remove.mutate(e.id)}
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
