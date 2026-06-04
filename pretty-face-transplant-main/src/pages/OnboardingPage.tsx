import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppContext } from "@/context/AppContext";
import mockApi from "@/data/mockApi";
import { ageRanges, goalOptions } from "@/data/assets";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Activity, User as UserIcon, UserRound, Salad, Drumstick, Egg, Leaf, Briefcase, HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DietPref, Gender } from "@/types";

const TOTAL_STEPS = 7;

const dietOptions: { value: DietPref; label: string; icon: React.ElementType; hint: string }[] = [
  { value: "veg", label: "Vegetarian", icon: Salad, hint: "No meat or fish" },
  { value: "nonveg", label: "Non-veg", icon: Drumstick, hint: "Anything goes" },
  { value: "vegan", label: "Vegan", icon: Leaf, hint: "Plant-based only" },
  { value: "eggetarian", label: "Eggetarian", icon: Egg, hint: "Veg + eggs" },
];

const occupationPresets = ["Student", "Desk job", "Field work", "Athlete", "Homemaker", "Other"];
const conditionPresets = ["None", "Diabetes", "PCOS / PCOD", "Thyroid", "Hypertension", "Back pain", "Other"];

const OnboardingPage = () => {
  const { user, setUser, setOnboardingCompleted } = useAppContext();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [name, setName] = useState(user?.name ?? user?.username ?? "");
  const [gender, setGender] = useState<Gender>("female");
  const [age, setAge] = useState<number | "">("");
  const [diet, setDiet] = useState<DietPref>("veg");
  const [weight, setWeight] = useState<number | "">("");
  const [height, setHeight] = useState<number | "">("");
  const [occupation, setOccupation] = useState("");
  const [condition, setCondition] = useState("None");
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">("maintain");

  const recommended = useMemo(() => {
    if (!age) return { intake: 2000, burn: 400 };
    const range = ageRanges.find((r) => Number(age) <= r.max) ?? ageRanges[ageRanges.length - 1];
    let intake = range.maintain;
    if (goal === "lose") intake -= 400;
    if (goal === "gain") intake += 300;
    if (gender === "female") intake -= 200;
    return { intake, burn: range.burn };
  }, [age, goal, gender]);

  const next = () => setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  const finish = async () => {
    if (!user) return;
    try {
      const updates = {
        name,
        gender,
        diet,
        occupation,
        condition,
        age: Number(age),
        weight: Number(weight),
        height: Number(height),
        goal,
        dailyCalorieIntake: recommended.intake,
        dailyCalorieBurn: recommended.burn,
      };
      await mockApi.user.update(user.id, updates as never);
      setUser({ ...user, ...updates });
      setOnboardingCompleted(true);
      toast.success(`Welcome, ${name.split(" ")[0]}! Oye is ready 🎉`);
      navigate("/");
    } catch {
      toast.error("Could not save. Try again.");
    }
  };

  const canProceed =
    (step === 1 && name.trim().length > 1) ||
    (step === 2 && age !== "" && Number(age) > 0) ||
    (step === 3) ||
    (step === 4 && weight !== "" && height !== "" && Number(weight) > 0 && Number(height) > 0) ||
    (step === 5 && occupation.trim().length > 0) ||
    (step === 6) ||
    step === 7;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 pt-8 pb-6 flex items-center gap-4">
        <div className="h-10 w-10 rounded-xl bg-gradient-primary grid place-items-center shadow-ring">
          <Activity className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
        </div>
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Step {step} of {TOTAL_STEPS}
          </p>
          <div className="mt-2 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-primary transition-all duration-500"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6">
        <div key={step} className="w-full max-w-md animate-fade-in-up">
          {step === 1 && (
            <StepWrap title="What should Oye call you?" hint="Your name powers personalized greetings.">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Full name
              </Label>
              <div className="relative mt-2">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="h-16 pl-12 text-lg font-bold rounded-2xl"
                />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Pick what feels right — you can always change it later.
              </p>
            </StepWrap>
          )}

          {step === 2 && (
            <StepWrap title="Your gender & age" hint="Helps us calibrate calorie targets.">
              <div className="grid grid-cols-3 gap-3 mb-6">
                {([
                  { v: "female", l: "Female", I: UserRound },
                  { v: "male", l: "Male", I: UserIcon },
                  { v: "other", l: "Other", I: UserIcon },
                ] as const).map((g) => {
                  const active = gender === g.v;
                  return (
                    <button
                      key={g.v}
                      onClick={() => setGender(g.v)}
                      className={cn(
                        "p-4 rounded-2xl border-2 transition flex flex-col items-center gap-2",
                        active ? "border-primary bg-primary/5 shadow-soft" : "border-border hover:border-primary/40",
                      )}
                    >
                      <g.I className={cn("h-6 w-6", active ? "text-primary" : "text-muted-foreground")} />
                      <span className="text-xs font-bold">{g.l}</span>
                    </button>
                  );
                })}
              </div>
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Age</Label>
              <div className="relative mt-2">
                <Input
                  type="number"
                  inputMode="numeric"
                  min={10}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder="0"
                  className="h-16 text-3xl font-extrabold pr-20 rounded-2xl text-center"
                />
                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">years</span>
              </div>
            </StepWrap>
          )}

          {step === 3 && (
            <StepWrap title="What do you eat?" hint="So Oye suggests meals you'll actually enjoy.">
              <div className="grid grid-cols-2 gap-3">
                {dietOptions.map((opt) => {
                  const active = diet === opt.value;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => setDiet(opt.value)}
                      className={cn(
                        "p-5 rounded-2xl border-2 text-left transition",
                        active ? "border-primary bg-primary/5 shadow-soft" : "border-border hover:border-primary/40",
                      )}
                    >
                      <Icon className={cn("h-6 w-6 mb-2", active ? "text-primary" : "text-muted-foreground")} />
                      <p className="font-bold">{opt.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{opt.hint}</p>
                    </button>
                  );
                })}
              </div>
            </StepWrap>
          )}

          {step === 4 && (
            <StepWrap title="Body stats" hint="Used to estimate your daily burn.">
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Current weight</Label>
                  <div className="relative mt-2">
                    <Input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value === "" ? "" : Number(e.target.value))}
                      placeholder="0"
                      className="h-16 text-2xl font-extrabold pr-16 rounded-2xl text-center"
                    />
                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">kg</span>
                  </div>
                </div>
                <div>
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Height</Label>
                  <div className="relative mt-2">
                    <Input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(e.target.value === "" ? "" : Number(e.target.value))}
                      placeholder="0"
                      className="h-16 text-2xl font-extrabold pr-16 rounded-2xl text-center"
                    />
                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">cm</span>
                  </div>
                </div>
              </div>
            </StepWrap>
          )}

          {step === 5 && (
            <StepWrap title="What do you do?" hint="So Oye matches yoga to your day.">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5" /> Occupation
              </Label>
              <Input
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g. Software engineer"
                className="h-14 mt-2 font-bold rounded-2xl"
              />
              <div className="flex flex-wrap gap-2 mt-4">
                {occupationPresets.map((p) => (
                  <button
                    key={p}
                    onClick={() => setOccupation(p)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-bold border transition",
                      occupation === p ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/40",
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </StepWrap>
          )}

          {step === 6 && (
            <StepWrap title="Any health conditions?" hint="Oye will tailor yoga & meals around it. Pick 'None' if all good.">
              <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                <HeartPulse className="h-4 w-4 text-primary" />
                Stays private — used only for in-app suggestions.
              </div>
              <div className="grid grid-cols-2 gap-2">
                {conditionPresets.map((c) => {
                  const active = condition === c;
                  return (
                    <button
                      key={c}
                      onClick={() => setCondition(c)}
                      className={cn(
                        "p-3 rounded-xl border-2 text-left text-sm font-bold transition",
                        active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40",
                      )}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              {!conditionPresets.includes(condition) && (
                <Input
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  placeholder="Describe…"
                  className="h-12 mt-3 rounded-xl"
                />
              )}
              <button
                onClick={() => setCondition("")}
                className="text-xs text-muted-foreground mt-3 underline"
              >
                Type custom condition
              </button>
            </StepWrap>
          )}

          {step === 7 && (
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">What's your goal?</h2>
              <p className="text-muted-foreground mt-2">Pick what fits you best — you can change it later.</p>
              <div className="mt-8 space-y-3">
                {goalOptions.map((opt) => {
                  const active = goal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setGoal(opt.value as "lose" | "maintain" | "gain")}
                      className={cn(
                        "w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between",
                        active ? "border-primary bg-primary/5 shadow-soft" : "border-border bg-card hover:border-primary/40",
                      )}
                    >
                      <div>
                        <p className="font-bold text-lg">{opt.label}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {opt.value === "lose" && "Slight calorie deficit"}
                          {opt.value === "maintain" && "Balanced nutrition"}
                          {opt.value === "gain" && "Calorie surplus + training"}
                        </p>
                      </div>
                      {active && (
                        <div className="h-8 w-8 rounded-full bg-gradient-primary grid place-items-center">
                          <Check className="h-4 w-4 text-primary-foreground" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 ft-soft-card p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Recommended intake</p>
                  <p className="text-2xl font-extrabold">{recommended.intake} kcal</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Target burn</p>
                  <p className="text-2xl font-extrabold text-accent">{recommended.burn} kcal</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="px-6 pb-10 pt-6">
        <div className="max-w-md mx-auto flex gap-3">
          {step > 1 && (
            <Button variant="outline" onClick={back} className="h-12 rounded-xl px-5">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          {step < TOTAL_STEPS ? (
            <Button
              onClick={next}
              disabled={!canProceed}
              className="flex-1 h-12 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-ring"
            >
              Continue <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={finish}
              className="flex-1 h-12 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-ring"
            >
              Finish setup <Check className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
};

const StepWrap = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => (
  <div>
    <h2 className="text-3xl font-extrabold tracking-tight">{title}</h2>
    <p className="text-muted-foreground mt-2">{hint}</p>
    <div className="mt-8">{children}</div>
  </div>
);

export default OnboardingPage;
