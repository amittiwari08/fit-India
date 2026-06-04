import { useMemo, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import mockApi from "@/data/mockApi";
import { ageRanges, goalLabels, goalOptions } from "@/data/assets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut, Save, Target, Scale, Ruler, Calendar } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const ProfilePage = () => {
  const { user, setUser, logout } = useAppContext();
  const [name, setName] = useState<string>(user?.name ?? user?.username ?? "");
  const [age, setAge] = useState<number | "">(user?.age ?? "");
  const [weight, setWeight] = useState<number | "">(user?.weight ?? "");
  const [height, setHeight] = useState<number | "">(user?.height ?? "");
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">(
    (user?.goal as "lose" | "maintain" | "gain") ?? "maintain",
  );
  const [saving, setSaving] = useState(false);

  const recommended = useMemo(() => {
    const a = Number(age || 30);
    const range = ageRanges.find((r) => a <= r.max) ?? ageRanges[ageRanges.length - 1];
    let intake = range.maintain;
    if (goal === "lose") intake -= 400;
    if (goal === "gain") intake += 300;
    return { intake, burn: range.burn };
  }, [age, goal]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const updates = {
        name,
        age: Number(age) || 0,
        weight: Number(weight) || 0,
        height: Number(height) || 0,
        goal,
        dailyCalorieIntake: recommended.intake,
        dailyCalorieBurn: recommended.burn,
      };
      await mockApi.user.update(user.id, updates);
      setUser({ ...user, ...updates });
      toast.success("Profile updated");
    } catch {
      toast.error("Could not update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero text-primary-foreground p-6 lg:p-8 shadow-card">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="relative flex items-center gap-5">
          <div className="h-20 w-20 rounded-3xl bg-white/20 grid place-items-center text-3xl font-extrabold">
            {(user?.name || user?.username || "U")[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-white/80">
              Profile
            </p>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight truncate">
              {user?.name || user?.username || "Athlete"}
            </h1>
            <p className="text-white/85 text-sm truncate">{user?.email}</p>
          </div>
        </div>
        <div className="relative grid grid-cols-3 gap-3 mt-6">
          <Mini label="Goal" value={goalLabels[goal]} />
          <Mini label="Intake" value={`${recommended.intake} kcal`} />
          <Mini label="Burn" value={`${recommended.burn} kcal`} />
        </div>
      </section>

      {/* Stats */}
      <section className="ft-card p-5 space-y-4">
        <h2 className="text-lg font-extrabold tracking-tight">Body stats</h2>
        <div>
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Display name
          </Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What should Oye call you?"
            className="h-12 mt-1.5 font-bold"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NumField
            icon={Calendar}
            label="Age"
            suffix="yrs"
            value={age}
            onChange={setAge}
          />
          <NumField
            icon={Scale}
            label="Weight"
            suffix="kg"
            value={weight}
            onChange={setWeight}
          />
          <NumField
            icon={Ruler}
            label="Height"
            suffix="cm"
            value={height}
            onChange={setHeight}
          />
        </div>
      </section>

      {/* Goal */}
      <section className="ft-card p-5">
        <h2 className="text-lg font-extrabold tracking-tight mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" /> Your goal
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {goalOptions.map((opt) => {
            const active = goal === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setGoal(opt.value as "lose" | "maintain" | "gain")}
                className={cn(
                  "p-4 rounded-2xl border-2 text-left transition",
                  active
                    ? "border-primary bg-primary/5 shadow-soft"
                    : "border-border hover:border-primary/40",
                )}
              >
                <p className="font-extrabold">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {opt.value === "lose" && "-400 kcal/day"}
                  {opt.value === "maintain" && "Balanced"}
                  {opt.value === "gain" && "+300 kcal/day"}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={save}
          disabled={saving}
          className="flex-1 h-12 rounded-xl bg-gradient-primary text-primary-foreground font-bold shadow-ring"
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving…" : "Save changes"}
        </Button>
        <Button
          onClick={logout}
          variant="outline"
          className="h-12 rounded-xl font-bold"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign out
        </Button>
      </div>
    </div>
  );
};

const Mini = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-2xl bg-white/15 backdrop-blur-sm px-3 py-3">
    <p className="text-[10px] uppercase tracking-widest text-white/80 font-bold">
      {label}
    </p>
    <p className="font-extrabold mt-1 truncate">{value}</p>
  </div>
);

const NumField = ({
  icon: Icon,
  label,
  suffix,
  value,
  onChange,
}: {
  icon: React.ElementType;
  label: string;
  suffix: string;
  value: number | "";
  onChange: (v: number | "") => void;
}) => (
  <div>
    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5" /> {label}
    </Label>
    <div className="relative mt-1.5">
      <Input
        type="number"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className="h-12 pr-12 font-bold text-lg"
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
        {suffix}
      </span>
    </div>
  </div>
);

export default ProfilePage;
