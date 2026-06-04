import { Navigate, Outlet } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import AppLayout from "@/components/AppLayout";

export const RequireAuth = () => {
  const { user, isUserFetched, onboardingCompleted } = useAppContext();
  if (!isUserFetched) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (!onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
};

export const RedirectIfAuthed = () => {
  const { user, isUserFetched, onboardingCompleted } = useAppContext();
  if (!isUserFetched) return null;
  if (user && onboardingCompleted) return <Navigate to="/" replace />;
  return <Outlet />;
};

export const RequireSignedInOnly = () => {
  const { user, isUserFetched } = useAppContext();
  if (!isUserFetched) return null;
  if (!user) return <Navigate to="/auth" replace />;
  return <Outlet />;
};
