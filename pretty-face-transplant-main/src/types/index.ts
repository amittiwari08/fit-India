export type Gender = "female" | "male" | "other";
export type DietPref = "veg" | "nonveg" | "vegan" | "eggetarian";
export type Goal = "lose" | "maintain" | "gain";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  name?: string;
  age?: number;
  weight?: number;
  height?: number;
  gender?: Gender;
  diet?: DietPref;
  occupation?: string;
  condition?: string;
  goal: Goal;
  dailyCalorieIntake: number;
  dailyCalorieBurn: number;
  weeklyBudget: number;
  onboarded: boolean;
  createdAt: string;
}

export type User = UserProfile | null;

export type ProfileUpdates = Partial<
  Omit<UserProfile, "id" | "email" | "username" | "createdAt" | "onboarded">
> & { onboarded?: true };

export interface LoginDetails {
  email: string;
  password: string;
}

export interface SignupDetails extends LoginDetails {
  username: string;
}

// Every dated entry uses the person's local day, as YYYY-MM-DD.
interface Entry {
  id: string;
  date: string;
  createdAt: string;
}

export interface FoodEntry extends Entry {
  name: string;
  calories: number;
  mealType: MealType;
}

export interface ActivityEntry extends Entry {
  name: string;
  duration: number;
  calories: number;
}

export interface Expense extends Entry {
  meal: string;
  amount: number;
}

export type NewFood = Omit<FoodEntry, "id" | "createdAt">;
export type NewActivity = Omit<ActivityEntry, "id" | "createdAt">;
export type NewExpense = Omit<Expense, "id" | "createdAt">;

export type AppContextType = {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
  login: (details: LoginDetails) => Promise<void>;
  signup: (details: SignupDetails) => Promise<void>;
  logout: () => Promise<void>;
  isUserFetched: boolean;
  onboardingCompleted: boolean;
  allFoodLogs: FoodEntry[];
  setAllFoodLogs: React.Dispatch<React.SetStateAction<FoodEntry[]>>;
  allActivityLogs: ActivityEntry[];
  setAllActivityLogs: React.Dispatch<React.SetStateAction<ActivityEntry[]>>;
};

export const initialState: AppContextType = {
  user: null,
  setUser: () => {},
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  isUserFetched: false,
  onboardingCompleted: false,
  allFoodLogs: [],
  setAllFoodLogs: () => {},
  allActivityLogs: [],
  setAllActivityLogs: () => {},
};
