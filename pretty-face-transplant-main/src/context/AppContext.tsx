import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import mockApi from "@/data/mockApi";
import type {
  ActivityEntry,
  AppContextType,
  Credentials,
  FoodEntry,
  User,
} from "@/types";
import { initialState } from "@/types";

const AppContext = createContext<AppContextType>(initialState);

const TOKEN_KEY = "fittrack_token";
const ONBOARDING_KEY = "fittrack_onboarding_completed";

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [isUserFetched, setIsUserFetched] = useState(false);
  const [onboardingCompleted, setOnboardingCompletedState] = useState(false);
  const [allFoodLogs, setAllFoodLogs] = useState<FoodEntry[]>([]);
  const [allActivityLogs, setAllActivityLogs] = useState<ActivityEntry[]>([]);

  const setOnboardingCompleted = (
    value: boolean | ((prev: boolean) => boolean),
  ) => {
    setOnboardingCompletedState((prev) => {
      const next = typeof value === "function" ? (value as (p: boolean) => boolean)(prev) : value;
      if (next) localStorage.setItem(ONBOARDING_KEY, "1");
      else localStorage.removeItem(ONBOARDING_KEY);
      return next;
    });
  };

  const refreshLogs = async () => {
    const [foods, acts] = await Promise.all([
      mockApi.foodLogs.list(),
      mockApi.activityLogs.list(),
    ]);
    setAllFoodLogs(foods.data);
    setAllActivityLogs(acts.data);
  };

  const fetchUser = async (token: string) => {
    if (!token) return;
    const res = await mockApi.user.me();
    const u = res.data;
    setUser({
      id: u.id,
      email: u.email,
      username: u.username,
      token,
      name: u.name,
      age: u.age,
      weight: u.weight,
      height: u.height,
      gender: u.gender,
      diet: u.diet,
      occupation: u.occupation,
      condition: u.condition,
      goal: u.goal,
      dailyCalorieIntake: u.dailyCalorieIntake,
      dailyCalorieBurn: u.dailyCalorieBurn,
      createdAt: u.createdAt,
    });
    await refreshLogs();
    setIsUserFetched(true);
  };

  const login = async (credentials: Credentials) => {
    const res = await mockApi.auth.login(credentials);
    localStorage.setItem(TOKEN_KEY, res.data.jwt);
    await fetchUser(res.data.jwt);
    setOnboardingCompleted(true);
  };

  const signup = async (credentials: Credentials) => {
    const res = await mockApi.auth.register(credentials);
    localStorage.setItem(TOKEN_KEY, res.data.jwt);
    await fetchUser(res.data.jwt);
    setOnboardingCompleted(false);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ONBOARDING_KEY);
    localStorage.removeItem("fitness_db");
    setUser(null);
    setOnboardingCompletedState(false);
    setAllFoodLogs([]);
    setAllActivityLogs([]);
    setIsUserFetched(false);
  };

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const onboarded = localStorage.getItem(ONBOARDING_KEY) === "1";
    setOnboardingCompletedState(onboarded);
    if (token) {
      fetchUser(token).catch(() => setIsUserFetched(true));
    } else {
      setIsUserFetched(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        login,
        signup,
        fetchUser,
        isUserFetched,
        logout,
        onboardingCompleted,
        setOnboardingCompleted,
        allFoodLogs,
        setAllFoodLogs,
        allActivityLogs,
        setAllActivityLogs,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
