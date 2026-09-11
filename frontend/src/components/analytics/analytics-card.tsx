import type { LucideIcon } from "lucide-react";

type IconColor = "sage" | "terra" | "amber";

const ICON_COLOR_CLASSES: Record<IconColor, { bg: string; icon: string }> = {
  sage: { bg: "bg-sage-100 dark:bg-sage-900/30", icon: "text-sage-600 dark:text-sage-400" },
  terra: { bg: "bg-terra-100 dark:bg-terra-900/30", icon: "text-terra-600 dark:text-terra-400" },
  amber: { bg: "bg-amber-100 dark:bg-amber-900/30", icon: "text-amber-600 dark:text-amber-400" },
};

interface AnalyticsCardProps {
  icon: LucideIcon;
  iconColor: IconColor;
  title: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
}

export function AnalyticsCard({ icon: Icon, iconColor, title, subtitle, children }: AnalyticsCardProps) {
  const colors = ICON_COLOR_CLASSES[iconColor];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-cream-300 dark:border-slate-800 hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-12 h-12 ${colors.bg} rounded-xl flex items-center justify-center`}>
          <Icon className={`h-6 w-6 ${colors.icon}`} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground dark:text-white">{title}</h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      {children}
    </div>
  );
}
