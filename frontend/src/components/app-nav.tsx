import { TrendingUp } from "lucide-react";

export function AppNavLogo() {
  return (
    <div className="flex items-center gap-2">
      <TrendingUp className="h-8 w-8 text-terra-500" />
      <span className="text-2xl font-black text-foreground">SalaryIQ</span>
    </div>
  );
}

interface AppNavProps {
  variant?: "default" | "compact";
  left?: React.ReactNode;
  center?: React.ReactNode;
  right?: React.ReactNode;
}

// "compact" (results page) is the only page whose body is dark-mode-aware,
// so only its nav carries dark: classes — the other 4 pages' bodies are
// light-only, and a dark nav above a light body would look broken.
const WRAPPER_CLASSES = {
  default: "border-b border-cream-300 bg-white/80 backdrop-blur-sm sticky top-0 z-50",
  compact:
    "border-b border-cream-300 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50",
};

export function AppNav({ variant = "default", left, center, right }: AppNavProps) {
  if (variant === "compact") {
    return (
      <header className={WRAPPER_CLASSES.compact}>
        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <div className="justify-self-start">{left}</div>
            <div className="justify-self-center">{center}</div>
            <div className="justify-self-end">{right}</div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={WRAPPER_CLASSES.default}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {left ?? <AppNavLogo />}
          <div className="flex items-center gap-4">{right}</div>
        </div>
      </div>
    </header>
  );
}
