"use client";

import { Calendar, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { AnalyticsCard } from "./analytics-card";
import type { EarningProjection } from "@/types";

interface EarningProjectionCardProps {
  data: EarningProjection;
  currency: string;
}

export function EarningProjectionCard({ data, currency }: EarningProjectionCardProps) {
  const { currentYear, year3, year5, averageAnnualGrowthRate } = data;

  return (
    <AnalyticsCard icon={Calendar} iconColor="terra" title="5-Year Projection" subtitle="Earning potential">
      {/* Timeline */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between p-3 bg-cream-50 dark:bg-slate-800 rounded-lg">
          <span className="text-sm font-medium text-muted-foreground">Current</span>
          <span className="text-lg font-bold text-foreground">{formatCurrency(currentYear, currency)}</span>
        </div>

        <div className="flex items-center justify-between p-3 bg-cream-50 dark:bg-slate-800 rounded-lg">
          <span className="text-sm font-medium text-muted-foreground">Year 3</span>
          <span className="text-lg font-bold text-terra-600 dark:text-terra-400">{formatCurrency(year3, currency)}</span>
        </div>

        <div className="flex items-center justify-between p-3 bg-terra-50 dark:bg-terra-900/20 rounded-lg border border-terra-200 dark:border-terra-800">
          <span className="text-sm font-medium text-terra-700 dark:text-terra-300">Year 5</span>
          <span className="text-xl font-black text-terra-600 dark:text-terra-400">{formatCurrency(year5, currency)}</span>
        </div>
      </div>

      {/* Growth Rate */}
      <div className="flex items-center justify-between pt-3 border-t border-cream-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-green-600" />
          <span className="text-sm text-muted-foreground">Avg. Annual Growth</span>
        </div>
        <span className="text-sm font-semibold text-green-600 dark:text-green-400">+{averageAnnualGrowthRate.toFixed(1)}%</span>
      </div>
    </AnalyticsCard>
  );
}
