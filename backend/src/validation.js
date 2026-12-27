import { z } from "zod";

const text = (max) => z.string().trim().min(1, "is required").max(max);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "must look like 2026-01-31")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
  }, "is not a real date");
const email = z.string().trim().toLowerCase().email("is not a valid email").max(254);

export const registerSchema = z.object({
  username: text(50),
  email,
  password: z.string().min(8, "must be at least 8 characters").max(200),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "is required").max(200),
});

export const profileSchema = z
  .object({
    name: text(80),
    age: z.number().int().min(1).max(120),
    weight: z.number().positive().max(500),
    height: z.number().positive().max(300),
    gender: z.enum(["female", "male", "other"]),
    diet: z.enum(["veg", "nonveg", "vegan", "eggetarian"]),
    occupation: text(80),
    condition: text(80),
    goal: z.enum(["lose", "maintain", "gain"]),
    dailyCalorieIntake: z.number().int().min(500).max(10000),
    dailyCalorieBurn: z.number().int().min(0).max(5000),
    weeklyBudget: z.number().min(0).max(1_000_000),
    onboarded: z.literal(true),
  })
  .partial()
  .strict();

export const foodSchema = z.object({
  name: text(120),
  calories: z.number().int().min(1).max(10000),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  date,
});

export const activitySchema = z.object({
  name: text(120),
  duration: z.number().int().min(1).max(1440),
  calories: z.number().int().min(0).max(20000),
  date,
});

export const expenseSchema = z.object({
  meal: text(120),
  amount: z.number().positive().max(1_000_000),
  date,
});
