// Oye — the in-app cheeky wellness buddy.
// Pure rule-based engine. Personalized via user profile.
import type { ActivityEntry, FoodEntry, User } from "@/types";

type Profile = NonNullable<User>;

const firstName = (u: Profile) =>
  (u.name?.split(" ")[0] || u.username || "champ").trim();

const r = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

// ---------- Greetings (time + condition aware) ----------
export const greetingForNow = (u: Profile): string => {
  const hour = new Date().getHours();
  const n = firstName(u);
  if (hour < 5)
    return r([
      `Oye ${n}, the owls called — go sleep! 🦉`,
      `${n}, midnight scroll mode? Bed > screen.`,
    ]);
  if (hour < 11)
    return r([
      `Good morning lazybones ${n}! ☀️ Hydrate first, scroll later.`,
      `Rise & shine, ${n}! Today's the day you smash that goal 💪`,
      `Oye ${n}, breakfast > snooze button. Fuel up!`,
    ]);
  if (hour < 15)
    return r([
      `Lunch o'clock, ${n}! 🍱 Don't skip — your future self will thank you.`,
      `Mid-day check-in, ${n}. Stretch those legs 🧘‍♀️`,
    ]);
  if (hour < 18)
    return r([
      `Afternoon slump, ${n}? Quick walk + water = instant reboot ⚡`,
      `Oye ${n}, brain fog hits? Snack smart, not sweet.`,
    ]);
  if (hour < 22)
    return r([
      `Evening, ${n}! How was today? Log it before you forget 📝`,
      `Dinner light, sleep tight — that's the cheat code, ${n}.`,
    ]);
  return r([
    `Wind down time, ${n} 🌙 Phone away, deep breaths in.`,
    `Oye ${n}, your body is filing a complaint. Sleep!`,
  ]);
};

// ---------- Reminders ----------
export interface OyeReminder {
  id: string;
  hour: number; // 0-23
  message: (u: Profile) => string;
}

export const reminders: OyeReminder[] = [
  {
    id: "morning",
    hour: 8,
    message: (u) => `Good morning lazybones ${firstName(u)}! ☀️ Glass of water, then breakfast.`,
  },
  {
    id: "lunch",
    hour: 13,
    message: (u) => `Oye ${firstName(u)}, lunch break! 🍱 Step away from the screen.`,
  },
  {
    id: "water",
    hour: 16,
    message: (u) => `Hydration check, ${firstName(u)}. 💧 Sip sip hooray!`,
  },
  {
    id: "yoga",
    hour: 18,
    message: (u) => `Evening yoga, ${firstName(u)}? 5 min unwinds the whole day 🧘`,
  },
  {
    id: "sleep",
    hour: 22,
    message: (u) => `Wind down time, ${firstName(u)} 🌙 Screens off in 30!`,
  },
];

// ---------- Suggestions based on context ----------
interface Context {
  consumed: number;
  burned: number;
  intakeTarget: number;
  burnTarget: number;
  todayFoods: FoodEntry[];
  todayActs: ActivityEntry[];
}

export const oyeReply = (q: string, u: Profile, ctx: Context): string => {
  const n = firstName(u);
  const lower = q.toLowerCase().trim();
  const remaining = ctx.intakeTarget - ctx.consumed;
  const burnLeft = ctx.burnTarget - ctx.burned;

  // Greeting
  if (/^(hi|hello|hey|oye|yo|namaste)/.test(lower))
    return greetingForNow(u);

  // Meals / what to eat
  if (/(eat|meal|food|hungry|breakfast|lunch|dinner|snack)/.test(lower)) {
    const veg = u.diet === "veg" || u.diet === "vegan" || u.diet === "eggetarian";
    const goal = u.goal ?? "maintain";
    const picks: string[] = [];
    if (goal === "lose") picks.push(veg ? "moong dal cheela + curd" : "grilled chicken + salad");
    if (goal === "gain") picks.push(veg ? "paneer paratha + lassi" : "egg bhurji + 2 toasts + milk");
    if (goal === "maintain") picks.push(veg ? "rajma rice bowl" : "fish curry + rice");
    if (u.condition?.toLowerCase().includes("diabet"))
      picks.push("methi roti + low-GI veg");
    if (u.condition?.toLowerCase().includes("pcos"))
      picks.push("flaxseed-sprinkled oats with berries");
    if (u.condition?.toLowerCase().includes("thyroid"))
      picks.push("ragi dosa + coconut chutney (avoid raw cabbage)");
    return `Try this, ${n}: **${picks.join(" or ")}**. You've got ${Math.max(0, remaining)} kcal left today 🍽️`;
  }

  // Yoga
  if (/(yoga|stretch|pose|tired|stress|relax)/.test(lower)) {
    const hour = new Date().getHours();
    if (hour < 11) return `Morning vibes, ${n}: try **Sun Salutations** + Cat-Cow. 8 min, full body wake-up 🌅`;
    if (hour > 20) return `Pre-sleep flow, ${n}: **Legs-up-the-wall** + Reclined Butterfly. Goodnight magic 🌙`;
    return `Mid-day reset, ${n}: 5 min seated twists + neck rolls. Desk warriors approved 💼`;
  }

  // Calorie / progress
  if (/(calorie|kcal|left|remain|how.*do|progress|goal)/.test(lower)) {
    if (remaining < 0)
      return `Oye ${n}, ${Math.abs(remaining)} kcal over today 😅 Take a 20-min walk to balance it out.`;
    return `${remaining} kcal left to eat, ${burnLeft > 0 ? `${burnLeft} kcal still to burn` : "burn target smashed 🔥"}, ${n}!`;
  }

  // Water
  if (/(water|hydrate|thirst)/.test(lower))
    return `Aim for **8 glasses**, ${n}. One every 90 min while awake = easy mode 💧`;

  // Sleep
  if (/(sleep|tired|insomnia|wake)/.test(lower))
    return `${n}, no screens 30 min before bed. Try **4-7-8 breathing** — knocks you out cold 😴`;

  // Weight loss / gain
  if (/(lose|fat|slim)/.test(lower))
    return `Slow & steady, ${n}. 500 kcal deficit/day = ~0.5 kg/week. Strength + walks > crash diets 💪`;
  if (/(gain|muscle|bulk)/.test(lower))
    return `Eat in surplus + lift heavy 3x/week, ${n}. Protein: ${Math.round((u.weight ?? 65) * 1.6)}g/day 🍗`;

  // Condition-specific
  if (u.condition && u.condition !== "None") {
    if (lower.includes(u.condition.toLowerCase()))
      return `For ${u.condition.toLowerCase()}, ${n}: gentle yoga, balanced meals, no skipping. Always check with your doctor too 🩺`;
  }

  // Fallback
  return r([
    `Hmm, tell me more, ${n}? Try: "what should I eat", "yoga ideas", or "calories left".`,
    `Oye ${n}, I'm best with meals, yoga, calories & reminders. Ask away!`,
    `Not sure I caught that, ${n}. Hit the suggestion chips below 👇`,
  ]);
};

export const oyeSuggestionChips = [
  "What should I eat?",
  "Yoga for now",
  "Calories left",
  "Tips for my goal",
];

// ---------- Personalized morning summary ----------
export const dailyBrief = (u: Profile, ctx: Context): string => {
  const n = firstName(u);
  const tips: string[] = [];
  if (ctx.consumed === 0) tips.push("log breakfast");
  if (ctx.burned < ctx.burnTarget * 0.3) tips.push("aim for a 20-min walk");
  if (u.condition && u.condition.toLowerCase().includes("diabet"))
    tips.push("low-GI lunch today");
  if (tips.length === 0) tips.push("keep crushing it 💪");
  return `Game plan for today, ${n}: ${tips.join(" • ")}.`;
};
