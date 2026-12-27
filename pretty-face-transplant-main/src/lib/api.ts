import type {
  ActivityEntry,
  Expense,
  FoodEntry,
  LoginDetails,
  NewActivity,
  NewExpense,
  NewFood,
  ProfileUpdates,
  SignupDetails,
  UserProfile,
} from "@/types";

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

// Sent when a signed-in request finds that the session has ended.
export const SESSION_ENDED = "fittrack:session-ended";

const request = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    if (res.status === 401 && !path.startsWith("/auth/")) {
      window.dispatchEvent(new Event(SESSION_ENDED));
    }
    throw new ApiError(
      data?.error ?? "The server isn't responding properly. Please try again.",
      res.status,
    );
  }
  return data as T;
};

const entries = <Entry, NewEntry>(path: string) => ({
  list: () => request<Entry[]>("GET", path),
  create: (entry: NewEntry) => request<Entry>("POST", path, entry),
  remove: (id: string) => request<void>("DELETE", `${path}/${encodeURIComponent(id)}`),
});

export const api = {
  auth: {
    login: (details: LoginDetails) => request<UserProfile>("POST", "/auth/login", details),
    signup: (details: SignupDetails) => request<UserProfile>("POST", "/auth/register", details),
    logout: () => request<void>("POST", "/auth/logout"),
  },
  me: {
    get: () => request<UserProfile>("GET", "/me"),
    update: (updates: ProfileUpdates) => request<UserProfile>("PATCH", "/me", updates),
  },
  foods: entries<FoodEntry, NewFood>("/foods"),
  activities: entries<ActivityEntry, NewActivity>("/activities"),
  expenses: entries<Expense, NewExpense>("/expenses"),
};

export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError ? error.message : fallback;
