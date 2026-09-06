"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import type { SalaryRange, Verdict } from "@/types";
import { formatCurrency } from "@/lib/utils";

// ============================================
// SALARY CHART COMPONENT
// ============================================

interface SalaryChartProps {
  salaryRange: SalaryRange;
  currentSalary?: number;
  currency?: string;
  verdict: Verdict;
}

export function SalaryChart({
  salaryRange,
  currentSalary,
  currency = "USD",
  verdict,
}: SalaryChartProps) {
  // Prepare chart data
  const chartData = [
    {
      name: "Min",
      value: salaryRange.min,
      label: "Minimum",
    },
    {
      name: "25th",
      value: salaryRange.percentile25 || salaryRange.min * 1.15,
      label: "25th Percentile",
    },
    {
      name: "Median",
      value: salaryRange.median,
      label: "Market Median",
    },
    {
      name: "75th",
      value: salaryRange.percentile75 || salaryRange.max * 0.85,
      label: "75th Percentile",
    },
    {
      name: "Max",
      value: salaryRange.max,
      label: "Maximum",
    },
  ];

  // Color based on verdict - using theme colors (Recharts needs hex values)
  const TERRA_500 = "#B85042"; // Terracotta primary
  const SAGE_500 = "#A7BEAE"; // Sage primary

  const getBarColor = (index: number) => {
    if (index === 2) return TERRA_500; // Terracotta for median
    return SAGE_500; // Sage for others
  };

  // Recharts SVG props need real hex values (no CSS vars) - detect OS
  // dark-mode preference once so grid/axis/tooltip stay legible.
  const [isDark] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  const gridStroke = isDark ? "#3a3a3a" : "#e2e8f0";
  const axisTickFill = isDark ? "#a0a0a0" : "#64748b";
  const tooltipBg = isDark ? "#2d2d2d" : "#1e293b";

  return (
    <div className="w-full space-y-4">
      {/* Chart title */}
      <div className="text-center">
        <h3 className="text-lg font-semibold text-foreground">
          Market Salary Range
        </h3>
        <p className="text-sm text-muted-foreground">
          Based on current market data
        </p>
      </div>

      {/* Chart */}
      <div className="w-full h-72 sm:h-80 bg-transparent rounded-lg">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 12, bottom: 50 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              dataKey="name"
              tick={{ fill: axisTickFill, fontSize: 12 }}
              angle={-30}
              textAnchor="end"
            />
            <YAxis
              tick={{ fill: axisTickFill, fontSize: 12 }}
              tickFormatter={(value) => formatCurrency(value, currency, true)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: "none",
                borderRadius: "8px",
                color: "#fff",
              }}
              formatter={(value: number) => [
                formatCurrency(value, currency),
                "Salary",
              ]}
              labelFormatter={(label) => {
                const item = chartData.find((d) => d.name === label);
                return item?.label || label;
              }}
            />

            {/* Current salary reference line */}
            {currentSalary && (
              <ReferenceLine
                y={currentSalary}
                stroke="#ef4444"
                strokeDasharray="5 5"
                strokeWidth={2}
                label={{
                  value: `Your Salary: ${formatCurrency(currentSalary, currency, true)}`,
                  position: "top",
                  fill: "#ef4444",
                  fontSize: 12,
                  fontWeight: "bold",
                }}
              />
            )}

            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(index)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-terra-500" />
          <span className="text-muted-foreground">
            Market Median
          </span>
        </div>
        {currentSalary && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-muted-foreground">
              Your Current Salary
            </span>
          </div>
        )}
      </div>

      {/* Salary breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        <div className="bg-sage-100 dark:bg-slate-800 p-4 rounded-lg">
          <p className="text-xs text-muted-foreground">Minimum</p>
          <p className="text-lg font-semibold text-foreground">
            {formatCurrency(salaryRange.min, currency)}
          </p>
        </div>
        <div className="bg-terra-100 dark:bg-terra-900/30 p-4 rounded-lg">
          <p className="text-xs text-terra-500 dark:text-terra-100">Median</p>
          <p className="text-lg font-semibold text-terra-900 dark:text-terra-100">
            {formatCurrency(salaryRange.median, currency)}
          </p>
        </div>
        <div className="bg-sage-100 dark:bg-slate-800 p-4 rounded-lg col-span-2 md:col-span-1">
          <p className="text-xs text-muted-foreground">Maximum</p>
          <p className="text-lg font-semibold text-foreground">
            {formatCurrency(salaryRange.max, currency)}
          </p>
        </div>
      </div>
    </div>
  );
}
