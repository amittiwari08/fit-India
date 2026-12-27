import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError, SESSION_ENDED } from "@/lib/api";
import type {
  ActivityEntry,
  AppContextType,
  FoodEntry,
  LoginDetails,
  SignupDetails,
  User,
  UserProfile,
} from "@/types";
import { initialState } from "@/types";

const AppContext = createContext<AppContextType>(initialState);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User>(null);
  const [isUserFetched, setIsUserFetched] = useState(false);
  const [allFoodLogs, setAllFoodLogs] = useState<FoodEntry[]>([]);
  const [allActivityLogs, setAllActivityLogs] = useState<ActivityEntry[]>([]);

  const enter = useCallback(async (profile: UserProfile) => {
    const [foods, activities] = await Promise.all([api.foods.list(), api.activities.list()]);
    setAllFoodLogs(foods);
    setAllActivityLogs(activities);
    setUser(profile);
  }, []);

  // Clears everything personal, so the next person on this browser starts fresh.
  const leave = useCallback(() => {
    setUser(null);
    setAllFoodLogs([]);
    setAllActivityLogs([]);
    queryClient.clear();
    sessionStorage.removeItem("oye_chat_v1");
    localStorage.removeItem("oye_reminders_fired_v1");
  }, [queryClient]);

  const login = async (details: LoginDetails) => enter(await api.auth.login(details));
  const signup = async (details: SignupDetails) => enter(await api.auth.signup(details));
  const logout = async () => {
    await api.auth.logout();
    leave();
  };

  useEffect(() => {
    api.me
      .get()
      .then(enter)
      .catch((error) => {
        if (!(error instanceof ApiError && error.status === 401)) {
          toast.error("Can't load your account right now. Please refresh in a moment.");
        }
      })
      .finally(() => setIsUserFetched(true));
  }, [enter]);

  useEffect(() => {
    window.addEventListener(SESSION_ENDED, leave);
    return () => window.removeEventListener(SESSION_ENDED, leave);
  }, [leave]);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        login,
        signup,
        logout,
        isUserFetched,
        onboardingCompleted: user?.onboarded ?? false,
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
