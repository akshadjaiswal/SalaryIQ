"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { SalaryRange } from "@/types";
import { calculateVerdict } from "@/lib/verdict-calc";
import { verdictConfig } from "@/lib/verdict-config";
import { formatCurrency, formatPercentage } from "@/lib/utils";

interface WhatIfSliderProps {
  salaryRange: SalaryRange;
  currency: string;
  initialSalary?: number;
}

export function WhatIfSlider({
  salaryRange,
  currency,
  initialSalary,
}: WhatIfSliderProps) {
  const startingSalary = initialSalary ?? salaryRange.median;
  const [hypotheticalSalary, setHypotheticalSalary] = useState(startingSalary);

  const { verdict, difference } = calculateVerdict(hypotheticalSalary, salaryRange);
  const config = verdictConfig[verdict];

  const isAtActual = hypotheticalSalary === startingSalary;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-lg">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-lg font-semibold text-foreground">What If?</h3>
        {!isAtActual && (
          <button
            type="button"
            onClick={() => setHypotheticalSalary(startingSalary)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-terra-500 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Drag to see how a different salary would be judged against the market range
      </p>

      <div className="text-center mb-4">
        <p className="text-3xl font-black text-foreground">
          {formatCurrency(hypotheticalSalary, currency)}
        </p>
        <div className="mt-2 inline-flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.badge}`}>
            {config.title}
          </span>
          <span className="text-sm text-muted-foreground">
            {formatPercentage(difference)} vs median
          </span>
        </div>
      </div>

      <input
        type="range"
        min={salaryRange.min}
        max={salaryRange.max}
        value={hypotheticalSalary}
        onChange={(e) => setHypotheticalSalary(Number(e.target.value))}
        className="w-full h-2 rounded-full bg-cream-200 dark:bg-slate-700 accent-terra-500 cursor-pointer"
        aria-label="Hypothetical salary"
      />

      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
        <span>{formatCurrency(salaryRange.min, currency, true)}</span>
        <span>{formatCurrency(salaryRange.max, currency, true)}</span>
      </div>
    </div>
  );
}
