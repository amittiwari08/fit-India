import { Drumstick, Egg, Leaf, Salad } from "lucide-react";
import type { DietPref } from "@/types";

export const dietOptions: {
  value: DietPref;
  label: string;
  icon: React.ElementType;
  hint: string;
}[] = [
  { value: "veg", label: "Vegetarian", icon: Salad, hint: "No meat or fish" },
  { value: "nonveg", label: "Non-veg", icon: Drumstick, hint: "Anything goes" },
  { value: "vegan", label: "Vegan", icon: Leaf, hint: "Plant-based only" },
  { value: "eggetarian", label: "Eggetarian", icon: Egg, hint: "Veg + eggs" },
];

export const conditionPresets = [
  "None",
  "Diabetes",
  "PCOS / PCOD",
  "Thyroid",
  "Hypertension",
  "Back pain",
  "Other",
];
