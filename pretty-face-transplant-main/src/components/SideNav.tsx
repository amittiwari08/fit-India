import { NavLink } from "react-router-dom";
import { Home, UtensilsCrossed, Dumbbell, User, Activity, Salad, Heart, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/context/AppContext";

const items = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/food", label: "Food Log", icon: UtensilsCrossed },
  { to: "/activity", label: "Activity Log", icon: Dumbbell },
  { to: "/meals", label: "Meal Plan", icon: Salad },
  { to: "/yoga", label: "Yoga", icon: Heart },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/profile", label: "Profile", icon: User },
];

const SideNav = () => {
  const { user } = useAppContext();
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-border/60 bg-card/60 backdrop-blur-xl p-6 z-30">
      <div className="flex items-center gap-3 mb-10">
        <div className="h-11 w-11 rounded-2xl bg-gradient-primary grid place-items-center shadow-ring">
          <Activity className="h-6 w-6 text-primary-foreground" strokeWidth={2.4} />
        </div>
        <div>
          <p className="font-extrabold text-lg leading-tight tracking-tight">FitTrack</p>
          <p className="text-xs text-muted-foreground">Daily wellness</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200",
                isActive
                  ? "bg-gradient-primary text-primary-foreground shadow-soft"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto ft-soft-card p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold mb-1">
          Signed in
        </p>
        <p className="font-bold truncate">{user?.username ?? "Athlete"}</p>
        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
      </div>
    </aside>
  );
};

export default SideNav;
