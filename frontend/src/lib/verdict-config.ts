import { TrendingUp, TrendingDown, Minus, type LucideIcon } from "lucide-react";
import type { Verdict } from "@/types";

export interface VerdictStyle {
  icon: LucideIcon;
  bg: string;
  border: string;
  text: string;
  badge: string;
  title: string;
}

export const verdictConfig: Record<Verdict, VerdictStyle> = {
  underpaid: {
    icon: TrendingDown,
    bg: "bg-red-50 dark:bg-red-950/20",
    border: "border-red-200 dark:border-red-800",
    text: "text-red-700 dark:text-red-400",
    badge: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300",
    title: "UNDERPAID",
  },
  fair: {
    icon: Minus,
    bg: "bg-sage-50 dark:bg-sage-900/20",
    border: "border-sage-500 dark:border-sage-600",
    text: "text-sage-900 dark:text-sage-500",
    badge: "bg-sage-100 dark:bg-sage-900/50 text-sage-900 dark:text-sage-500",
    title: "FAIRLY PAID",
  },
  overpaid: {
    icon: TrendingUp,
    bg: "bg-amber-50 dark:bg-amber-950/20",
    border: "border-amber-300 dark:border-amber-700",
    text: "text-amber-700 dark:text-amber-400",
    badge: "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300",
    title: "ABOVE MARKET",
  },
};
