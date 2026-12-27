import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, User as UserIcon, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppContext } from "@/context/AppContext";
import BrandHeader from "@/components/BrandHeader";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api";

const AuthPage = () => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAppContext();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await login({ email, password });
        navigate("/");
      } else {
        await signup({ email, password, username });
        navigate("/onboarding");
      }
    } catch (err) {
      toast.error(errorMessage(err, "Something went wrong. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Hero */}
      <div className="hidden lg:flex relative bg-gradient-hero text-primary-foreground p-12 flex-col justify-between overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <BrandHeader subtitle="Your daily wellness companion" />
        <div className="relative space-y-6">
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
            Track. Move.<br />Transform.
          </h1>
          <p className="text-lg text-white/85 max-w-md">
            Log meals, crush workouts and watch your weekly progress in a single, beautiful view.
          </p>
          <div className="flex gap-6 pt-4">
            <Stat label="Daily target" value="2,200" suffix="kcal" />
            <Stat label="Avg burn" value="400" suffix="kcal" />
            <Stat label="Streak" value="7" suffix="days" />
          </div>
        </div>
        <p className="relative text-xs text-white/70">© FitTrack</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="lg:hidden mb-8">
            <BrandHeader subtitle="Welcome back" />
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-muted-foreground mt-2 mb-8">
            {mode === "login"
              ? "Sign in to keep your streak alive."
              : "Start your wellness journey in seconds."}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <Field icon={UserIcon} label="Username">
                <Input
                  required
                  placeholder="yourname"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 h-12"
                />
              </Field>
            )}
            <Field icon={Mail} label="Email">
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12"
              />
            </Field>
            <Field icon={Lock} label="Password">
              <Input
                type="password"
                required
                minLength={mode === "signup" ? 8 : undefined}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 h-12"
              />
            </Field>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 bg-gradient-primary hover:opacity-95 text-primary-foreground text-base font-bold rounded-xl shadow-ring"
            >
              {loading
                ? "Please wait…"
                : mode === "login"
                ? "Sign in"
                : "Create account"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-6">
            {mode === "login" ? "New to FitTrack?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-primary font-bold hover:underline"
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

const Field = ({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) => (
  <div>
    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
      {label}
    </Label>
    <div className="relative mt-1.5">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      {children}
    </div>
  </div>
);

const Stat = ({ label, value, suffix }: { label: string; value: string; suffix: string }) => (
  <div>
    <p className="text-xs uppercase tracking-wider text-white/70 font-semibold">{label}</p>
    <p className="text-2xl font-extrabold mt-1">
      {value} <span className="text-sm font-medium text-white/80">{suffix}</span>
    </p>
  </div>
);

export default AuthPage;
