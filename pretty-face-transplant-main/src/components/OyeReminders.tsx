import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAppContext } from "@/context/AppContext";
import { reminders } from "@/lib/oye";
import { Sparkles } from "lucide-react";
import { createElement } from "react";

const STORAGE_KEY = "oye_reminders_fired_v1";

interface FiredMap { [id: string]: string } // id -> YYYY-MM-DD

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const loadFired = (): FiredMap => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};
const saveFired = (m: FiredMap) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(m));

const OyeReminders = () => {
  const { user } = useAppContext();
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!user) return;

    const check = () => {
      const now = new Date();
      const hour = now.getHours();
      const today = todayKey();
      const fired = loadFired();
      reminders.forEach((rem) => {
        const key = `${today}:${rem.id}`;
        if (hour >= rem.hour && fired[rem.id] !== today && !fired[key]) {
          toast(rem.message(user), {
            duration: 7000,
            icon: createElement(Sparkles, { className: "h-4 w-4 text-primary" }),
          });
          fired[rem.id] = today;
          fired[key] = today;
        }
      });
      saveFired(fired);
    };

    // First check after a short delay so the page settles
    const startTimeout = window.setTimeout(check, 4000);
    // Then every 60s
    tickRef.current = window.setInterval(check, 60_000);

    return () => {
      window.clearTimeout(startTimeout);
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [user]);

  return null;
};

export default OyeReminders;
