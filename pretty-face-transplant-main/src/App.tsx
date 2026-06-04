import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import {
  RedirectIfAuthed,
  RequireAuth,
  RequireSignedInOnly,
} from "@/components/RouteGuards";
import AuthPage from "./pages/AuthPage";
import OnboardingPage from "./pages/OnboardingPage";
import Dashboard from "./pages/Dashboard";
import FoodLogPage from "./pages/FoodLogPage";
import ActivityLogPage from "./pages/ActivityLogPage";
import ProfilePage from "./pages/ProfilePage";
import MealsPage from "./pages/MealsPage";
import YogaPage from "./pages/YogaPage";
import BudgetPlannerPage from "./pages/BudgetPlannerPage";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppProvider>
          <Routes>
            <Route element={<RedirectIfAuthed />}>
              <Route path="/auth" element={<AuthPage />} />
            </Route>
            <Route element={<RequireSignedInOnly />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/food" element={<FoodLogPage />} />
              <Route path="/activity" element={<ActivityLogPage />} />
              <Route path="/meals" element={<MealsPage />} />
              <Route path="/yoga" element={<YogaPage />} />
              <Route path="/budget" element={<BudgetPlannerPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
