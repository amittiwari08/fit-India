import { useState } from "react";
import { yogaSessions } from "@/data/wellness";
import { useAppContext } from "@/context/AppContext";
import { toast } from "sonner";
import YogaPlayer from "@/components/YogaPlayer";
import { quickActivities } from "@/data/assets";
import { api, errorMessage } from "@/lib/api";
import { todayKey } from "@/lib/date";
import { Clock, Heart, Play, Sparkles } from "lucide-react";

const pickByHour = () => {
  const h = new Date().getHours();
  if (h >= 4 && h < 11) return "morning";
  if (h >= 19 || h < 4) return "evening";
  return "midday";
};

const YogaPage = () => {
  const { user, setAllActivityLogs } = useAppContext();
  const [playing, setPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeId, setActiveId] = useState(pickByHour());
  const active = yogaSessions.find((s) => s.id === activeId)!;
  const ActiveIcon = active.icon;
  const firstName = (user?.name?.split(" ")[0] || user?.username || "you").trim();

  const finish = async (seconds: number) => {
    if (seconds < 30) {
      setPlaying(false);
      toast("Too short to log. Come back when you're ready.");
      return;
    }
    const duration = Math.max(1, Math.round(seconds / 60));
    const rate = quickActivities.find((a) => a.name === "Yoga")?.rate ?? 4;
    setSaving(true);
    try {
      const entry = await api.activities.create({
        name: active.title,
        duration,
        calories: Math.round((rate * (user?.weight || 70) * duration) / 60),
        date: todayKey(),
      });
      setAllActivityLogs((prev) => [...prev, entry]);
      setPlaying(false);
      toast.success(`${duration} min of yoga added to your activity log`);
    } catch (error) {
      toast.error(errorMessage(error, "Could not save session"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero text-primary-foreground p-6 lg:p-8 shadow-card animate-fade-in-up">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">
            Mind & body
          </p>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mt-2 flex items-center gap-2">
            <Heart className="h-7 w-7" /> Yoga sessions
          </h1>
          <p className="text-sm text-white/85 mt-2">
            Gentle flows for morning energy and deep evening rest.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5" /> Oye picked <span className="capitalize">{active.id}</span> for {firstName}
          </div>
        </div>
      </div>

      {/* Session picker */}
      <div className="grid grid-cols-3 gap-3">
        {yogaSessions.map((s) => {
          const Icon = s.icon;
          const isActive = s.id === activeId;
          return (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              disabled={playing}
              className={`ft-card p-4 text-left transition-all ${
                isActive ? "ring-2 ring-primary shadow-card" : "hover:bg-secondary/40"
              }`}
            >
              <div
                className={`h-10 w-10 rounded-xl ${s.gradient} text-primary-foreground grid place-items-center mb-2`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-bold text-sm leading-tight">{s.title.split(" ")[0]}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{s.totalMin} min</p>
            </button>
          );
        })}
      </div>

      {/* Active session */}
      <section className="ft-card p-5 lg:p-6 animate-fade-in-up">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`h-12 w-12 rounded-2xl ${active.gradient} text-primary-foreground grid place-items-center shadow-soft shrink-0`}
            >
              <ActiveIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold tracking-tight truncate">{active.title}</h2>
              <p className="text-sm text-muted-foreground truncate">{active.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary text-xs font-bold shrink-0">
            <Clock className="h-3.5 w-3.5" />
            {active.totalMin} min
          </div>
        </div>

        {playing ? (
          <YogaPlayer session={active} saving={saving} onFinish={finish} />
        ) : (
          <button
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-primary text-primary-foreground font-bold shadow-soft hover:opacity-95 transition-opacity"
            onClick={() => setPlaying(true)}
          >
            <Play className="h-4 w-4 fill-current" />
            Start session
          </button>
        )}

        <ol className="mt-5 space-y-3">
          {active.poses.map((p, idx) => (
            <li
              key={p.name}
              className="flex items-center gap-3 p-3 rounded-2xl bg-secondary/60"
            >
              <div className="h-8 w-8 shrink-0 rounded-full bg-background border border-border grid place-items-center font-extrabold text-sm tabular-nums">
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground truncate">{p.benefit}</p>
              </div>
              <span className="text-xs font-bold tabular-nums text-primary shrink-0">
                {p.duration}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default YogaPage;
