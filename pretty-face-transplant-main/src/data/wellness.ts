import { Sunrise, Sun, Moon, Cookie, Flame, Leaf } from "lucide-react";

export type Goal = "lose" | "maintain" | "gain";

export type DietTag = "veg" | "nonveg" | "vegan" | "eggetarian";

export interface MealSuggestion {
  name: string;
  kcal: number;
  protein: number; // grams
  tags: string[];
  diet?: DietTag[]; // suitable diets (omit = all)
  conditions?: string[]; // condition keywords this meal is great for
  note: string;
}

export interface MealPlan {
  breakfast: MealSuggestion[];
  lunch: MealSuggestion[];
  dinner: MealSuggestion[];
  snack: MealSuggestion[];
}

export const mealPlans: Record<Goal, MealPlan> = {
  lose: {
    breakfast: [
      { name: "Greek yogurt + berries", kcal: 220, protein: 18, tags: ["low-carb", "high-protein"], diet: ["veg"], note: "Keeps you full till lunch." },
      { name: "Veggie omelette (2 eggs)", kcal: 260, protein: 20, tags: ["keto-friendly"], diet: ["eggetarian", "nonveg"], note: "Add spinach for iron." },
      { name: "Overnight oats (½ cup)", kcal: 250, protein: 10, tags: ["fiber"], diet: ["veg", "vegan"], note: "Use almond milk to cut calories." },
    ],
    lunch: [
      { name: "Grilled chicken salad", kcal: 380, protein: 35, tags: ["lean", "high-protein"], diet: ["nonveg"], note: "Olive oil + lemon dressing." },
      { name: "Lentil soup + side salad", kcal: 340, protein: 18, tags: ["plant", "fiber"], diet: ["veg", "vegan"], note: "Great for digestion." },
      { name: "Tuna lettuce wraps", kcal: 320, protein: 28, tags: ["low-carb"], diet: ["nonveg"], note: "Skip mayo, use avocado." },
      { name: "Paneer tikka salad", kcal: 360, protein: 24, tags: ["high-protein"], diet: ["veg"], note: "Grilled, not fried." },
    ],
    dinner: [
      { name: "Baked salmon + broccoli", kcal: 420, protein: 32, tags: ["omega-3"], diet: ["nonveg"], note: "Anti-inflammatory dinner." },
      { name: "Tofu stir-fry (no rice)", kcal: 360, protein: 22, tags: ["plant"], diet: ["veg", "vegan"], note: "Heavy on greens." },
      { name: "Zucchini noodles + turkey", kcal: 380, protein: 30, tags: ["low-carb"], diet: ["nonveg"], note: "Comfort food, fewer carbs." },
    ],
    snack: [
      { name: "Apple + almond butter", kcal: 180, protein: 5, tags: ["fiber"], diet: ["veg", "vegan"], note: "1 tbsp nut butter." },
      { name: "Cottage cheese cup", kcal: 150, protein: 14, tags: ["high-protein"], diet: ["veg"], note: "Top with cinnamon." },
    ],
  },
  maintain: {
    breakfast: [
      { name: "Avocado toast + egg", kcal: 380, protein: 15, tags: ["balanced"], diet: ["eggetarian", "nonveg"], note: "Whole-grain bread." },
      { name: "Smoothie bowl", kcal: 420, protein: 18, tags: ["antioxidants"], diet: ["veg", "vegan"], note: "Banana, oats, protein powder." },
      { name: "Whole-grain pancakes", kcal: 400, protein: 12, tags: ["energizing"], diet: ["veg"], note: "Top with fresh fruit." },
      { name: "Poha + peanuts", kcal: 350, protein: 9, tags: ["desi"], diet: ["veg", "vegan"], note: "Light yet filling." },
    ],
    lunch: [
      { name: "Chicken burrito bowl", kcal: 560, protein: 38, tags: ["balanced"], diet: ["nonveg"], note: "Brown rice + beans + salsa." },
      { name: "Quinoa power bowl", kcal: 520, protein: 22, tags: ["plant"], diet: ["veg", "vegan"], note: "Add chickpeas + tahini." },
      { name: "Turkey sandwich + soup", kcal: 540, protein: 30, tags: ["classic"], diet: ["nonveg"], note: "Whole-grain bread." },
      { name: "Rajma rice + salad", kcal: 540, protein: 20, tags: ["desi"], diet: ["veg", "vegan"], note: "Classic comfort plate." },
    ],
    dinner: [
      { name: "Pasta + grilled chicken", kcal: 600, protein: 38, tags: ["balanced"], diet: ["nonveg"], note: "Tomato-basil sauce." },
      { name: "Stir-fried beef + rice", kcal: 620, protein: 35, tags: ["iron-rich"], diet: ["nonveg"], note: "Plenty of veggies." },
      { name: "Veggie curry + naan", kcal: 580, protein: 18, tags: ["plant"], diet: ["veg"], note: "Coconut milk base." },
      { name: "Dal tadka + jeera rice", kcal: 540, protein: 18, tags: ["desi"], diet: ["veg", "vegan"], note: "Comfort done right." },
    ],
    snack: [
      { name: "Trail mix (small)", kcal: 220, protein: 6, tags: ["energy"], diet: ["veg", "vegan"], note: "Watch portion size." },
      { name: "Hummus + pita", kcal: 240, protein: 8, tags: ["plant"], diet: ["veg", "vegan"], note: "With carrot sticks too." },
    ],
  },
  gain: {
    breakfast: [
      { name: "Peanut butter banana oats", kcal: 560, protein: 22, tags: ["bulk"], diet: ["veg"], note: "2 tbsp PB + whole milk." },
      { name: "3-egg scramble + toast", kcal: 580, protein: 28, tags: ["high-protein"], diet: ["eggetarian", "nonveg"], note: "Add cheese + butter toast." },
      { name: "Mass-builder smoothie", kcal: 620, protein: 35, tags: ["liquid-cals"], diet: ["veg"], note: "Whey + oats + banana + milk." },
      { name: "Paneer paratha + curd", kcal: 600, protein: 24, tags: ["desi"], diet: ["veg"], note: "Hearty desi bulk fuel." },
    ],
    lunch: [
      { name: "Chicken rice bowl + avocado", kcal: 720, protein: 45, tags: ["bulk"], diet: ["nonveg"], note: "Generous portion of rice." },
      { name: "Beef burrito + sour cream", kcal: 780, protein: 38, tags: ["calorie-dense"], diet: ["nonveg"], note: "Loaded with cheese & beans." },
      { name: "Salmon pasta + olive oil", kcal: 750, protein: 40, tags: ["omega-3"], diet: ["nonveg"], note: "Drizzle EVOO generously." },
      { name: "Chole bhature + lassi", kcal: 780, protein: 24, tags: ["desi"], diet: ["veg"], note: "Cheat-day calories, on purpose." },
    ],
    dinner: [
      { name: "Steak + mashed potatoes", kcal: 820, protein: 50, tags: ["iron-rich"], diet: ["nonveg"], note: "Add butter to potatoes." },
      { name: "Chicken thighs + rice + ghee", kcal: 780, protein: 45, tags: ["bulk"], diet: ["nonveg"], note: "Dark meat = more cals." },
      { name: "Lasagna + garlic bread", kcal: 850, protein: 38, tags: ["comfort"], diet: ["veg", "eggetarian", "nonveg"], note: "Two slices, no guilt." },
      { name: "Paneer butter masala + naan", kcal: 800, protein: 28, tags: ["desi"], diet: ["veg"], note: "Generous ghee finish." },
    ],
    snack: [
      { name: "Protein shake + banana", kcal: 380, protein: 30, tags: ["post-workout"], diet: ["veg"], note: "Great after training." },
      { name: "Greek yogurt + granola + honey", kcal: 420, protein: 20, tags: ["energy"], diet: ["veg"], note: "Use full-fat yogurt." },
    ],
  },
};

// Yoga sequences
export interface YogaPose {
  name: string;
  duration: string;
  benefit: string;
}

export interface YogaSession {
  id: string;
  title: string;
  subtitle: string;
  totalMin: number;
  icon: typeof Sun;
  gradient: string;
  poses: YogaPose[];
}

export const yogaSessions: YogaSession[] = [
  {
    id: "morning",
    title: "Morning Wake-Up Flow",
    subtitle: "Energize body & mind",
    totalMin: 12,
    icon: Sunrise,
    gradient: "bg-gradient-warm",
    poses: [
      { name: "Child's Pose", duration: "1 min", benefit: "Gentle spine warm-up" },
      { name: "Cat-Cow Stretch", duration: "2 min", benefit: "Mobilizes the back" },
      { name: "Downward Dog", duration: "2 min", benefit: "Wakes up hamstrings" },
      { name: "Sun Salutation A", duration: "3 rounds", benefit: "Full-body activation" },
      { name: "Warrior II", duration: "1 min/side", benefit: "Builds leg strength" },
      { name: "Standing Forward Fold", duration: "1 min", benefit: "Calms nervous system" },
    ],
  },
  {
    id: "midday",
    title: "Midday Reset",
    subtitle: "5-minute desk break",
    totalMin: 5,
    icon: Sun,
    gradient: "bg-gradient-primary",
    poses: [
      { name: "Seated Neck Rolls", duration: "1 min", benefit: "Releases tension" },
      { name: "Seated Twist", duration: "1 min/side", benefit: "Spine mobility" },
      { name: "Shoulder Openers", duration: "1 min", benefit: "Posture reset" },
      { name: "Wrist Stretches", duration: "1 min", benefit: "Combats typing strain" },
    ],
  },
  {
    id: "evening",
    title: "Before-Sleep Wind Down",
    subtitle: "Calm the nervous system",
    totalMin: 10,
    icon: Moon,
    gradient: "bg-gradient-hero",
    poses: [
      { name: "Legs Up The Wall", duration: "3 min", benefit: "Drains tired legs" },
      { name: "Reclined Butterfly", duration: "2 min", benefit: "Opens hips deeply" },
      { name: "Supine Twist", duration: "1 min/side", benefit: "Releases lower back" },
      { name: "Happy Baby", duration: "1 min", benefit: "Soothes the spine" },
      { name: "Savasana", duration: "2 min", benefit: "Deep relaxation" },
    ],
  },
];

export const mealIconMap = {
  breakfast: Sunrise,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
} as const;

export const goalCopy: Record<Goal, { title: string; tagline: string; icon: typeof Flame }> = {
  lose: { title: "Weight Loss Plan", tagline: "Lean, satisfying, high-protein", icon: Flame },
  maintain: { title: "Maintenance Plan", tagline: "Balanced energy, all day", icon: Leaf },
  gain: { title: "Muscle Gain Plan", tagline: "Calorie-dense, protein-packed", icon: Flame },
};

// Condition-friendly bonus meals (added to suggestions when condition matches).
export const conditionBoosters: Record<string, MealSuggestion[]> = {
  diabetes: [
    { name: "Methi roti + sautéed greens", kcal: 320, protein: 12, tags: ["low-GI", "fiber"], diet: ["veg", "vegan"], conditions: ["diabetes"], note: "Stabilizes blood sugar." },
    { name: "Moong dal cheela + mint chutney", kcal: 280, protein: 16, tags: ["low-GI", "high-protein"], diet: ["veg"], conditions: ["diabetes"], note: "Slow-release energy." },
  ],
  pcos: [
    { name: "Flaxseed oats + berries", kcal: 310, protein: 12, tags: ["hormone-friendly"], diet: ["veg", "vegan"], conditions: ["pcos"], note: "Anti-inflammatory + hormone support." },
    { name: "Cinnamon-spiced dalia bowl", kcal: 280, protein: 10, tags: ["low-GI"], diet: ["veg"], conditions: ["pcos"], note: "Cinnamon helps insulin sensitivity." },
  ],
  thyroid: [
    { name: "Ragi dosa + coconut chutney", kcal: 340, protein: 11, tags: ["mineral-rich"], diet: ["veg"], conditions: ["thyroid"], note: "Skip raw cabbage / cauliflower." },
    { name: "Brazil-nut yogurt parfait", kcal: 290, protein: 14, tags: ["selenium"], diet: ["veg"], conditions: ["thyroid"], note: "2 brazil nuts = daily selenium." },
  ],
  hypertension: [
    { name: "Banana-oat smoothie (no salt)", kcal: 320, protein: 10, tags: ["potassium"], diet: ["veg"], conditions: ["hypertension"], note: "Potassium balances sodium." },
    { name: "Grilled veggie quinoa bowl", kcal: 380, protein: 14, tags: ["DASH"], diet: ["veg", "vegan"], conditions: ["hypertension"], note: "DASH-style plate." },
  ],
  "back pain": [
    { name: "Turmeric milk + soaked almonds", kcal: 220, protein: 8, tags: ["anti-inflammatory"], diet: ["veg"], conditions: ["back pain"], note: "Curcumin eases inflammation." },
  ],
};

export const filterMealsByDiet = (meals: MealSuggestion[], diet?: DietTag): MealSuggestion[] => {
  if (!diet) return meals;
  // Map diet preferences to acceptable tags
  const allowedFor: Record<DietTag, DietTag[]> = {
    veg: ["veg", "vegan"],
    vegan: ["vegan"],
    eggetarian: ["veg", "vegan", "eggetarian"],
    nonveg: ["veg", "vegan", "eggetarian", "nonveg"],
  };
  const allow = allowedFor[diet];
  return meals.filter((m) => !m.diet || m.diet.some((d) => allow.includes(d)));
};

export const conditionKey = (raw?: string): string | null => {
  if (!raw) return null;
  const k = raw.toLowerCase().trim();
  if (!k || k === "none") return null;
  if (k.includes("diabet")) return "diabetes";
  if (k.includes("pcos") || k.includes("pcod")) return "pcos";
  if (k.includes("thyroid")) return "thyroid";
  if (k.includes("hyper") || k.includes("bp") || k.includes("pressure")) return "hypertension";
  if (k.includes("back")) return "back pain";
  return null;
};

