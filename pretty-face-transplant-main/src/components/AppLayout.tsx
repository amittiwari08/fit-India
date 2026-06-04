import type { ReactNode } from "react";
import BottomNav from "./BottomNav";
import SideNav from "./SideNav";
import OyeAgent from "./OyeAgent";
import OyeReminders from "./OyeReminders";

const AppLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <SideNav />
      <main className="lg:pl-64 pb-28 lg:pb-10">
        <div className="mx-auto w-full max-w-2xl lg:max-w-5xl px-4 lg:px-10 pt-6 lg:pt-10">
          {children}
        </div>
      </main>
      <BottomNav />
      <OyeAgent />
      <OyeReminders />
    </div>
  );
};

export default AppLayout;
