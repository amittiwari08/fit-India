import { NavLink, useLocation } from "react-router-dom";
import { Home, UtensilsCrossed, Dumbbell, User, Salad, Heart, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Home", icon: Home },
  { to: "/food", label: "Food", icon: UtensilsCrossed },
  { to: "/activity", label: "Move", icon: Dumbbell },
  { to: "/meals", label: "Meals", icon: Salad },
  { to: "/yoga", label: "Yoga", icon: Heart },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/profile", label: "Me", icon: User },
];

const BottomNav = () => {
  const location = useLocation();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 lg:left-64 lg:right-0">
      <div className="mx-auto max-w-3xl lg:max-w-none px-3 pb-3 pt-2">
        <div className="ft-glass rounded-2xl shadow-card flex items-center justify-around p-1 gap-0.5">
          {items.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                className={cn(
                  "flex-1 min-w-0 flex flex-col items-center gap-0.5 rounded-xl py-2 px-1 transition-all duration-200",
                  active
                    ? "bg-gradient-primary text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 2} />
                <span className="text-[9px] font-semibold tracking-wide uppercase truncate">
                  {label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
