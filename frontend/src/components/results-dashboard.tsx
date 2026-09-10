"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/types";
import { SalaryChart } from "./salary-chart";
import { ShareButtons } from "./share-buttons";
import { WhatIfSlider } from "./what-if-slider";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { verdictConfig } from "@/lib/verdict-config";
import {
  Lightbulb,
  Target,
  Brain,
  BarChart3,
  Check,
} from "lucide-react";
import { MarketPositionCard } from "./analytics/market-position-card";
import { EarningProjectionCard } from "./analytics/earning-projection-card";
import { SkillImpactCard } from "./analytics/skill-impact-card";
import { LocationComparisonCard } from "./analytics/location-comparison-card";
import { IndustryBenchmarkCard } from "./analytics/industry-benchmark-card";
import { TimeToTargetCard } from "./analytics/time-to-target-card";

// ============================================
// RESULTS DASHBOARD COMPONENT
// ============================================

interface ResultsDashboardProps {
  result: AnalysisResult;
}

export function ResultsDashboard({ result }: ResultsDashboardProps) {
  const { verdict, difference, salaryRange, recommendations, reasoning, confidence, currency } = result;

  const config = verdictConfig[verdict];
  const Icon = config.icon;

  const [checkedItems, setCheckedItems] = useState<Set<number>>(() => {
    if (typeof window === "undefined") return new Set();
    const stored = localStorage.getItem(`checklist-${result.id}`);
    if (!stored) return new Set();
    try {
      return new Set(JSON.parse(stored));
    } catch {
      return new Set();
    }
  });

  const toggleChecked = (index: number) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      localStorage.setItem(`checklist-${result.id}`, JSON.stringify([...next]));
      return next;
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Main Verdict Card */}
      <div
        className={`${config.bg} ${config.border} border-2 rounded-2xl p-6 sm:p-8 text-center`}
        role="status"
        aria-live="polite"
      >
        <div className="flex justify-center mb-4">
          <Icon className={`h-16 w-16 ${config.text}`} />
        </div>

        <h1
          className={`text-3xl sm:text-4xl md:text-5xl font-black mb-4 ${config.text}`}
        >
          You're {config.title}
        </h1>

        <p className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2">
          {formatPercentage(difference)}
        </p>

        <p className="text-muted-foreground">
          {verdict === "underpaid" && "below market median"}
          {verdict === "fair" && "within market range"}
          {verdict === "overpaid" && "above market median"}
        </p>

        {/* Market range summary */}
        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-sm text-muted-foreground mb-2">
            Market Salary Range
          </p>
          <p className="text-xl font-semibold text-foreground">
            {formatCurrency(salaryRange.min, currency)} -{" "}
            {formatCurrency(salaryRange.max, currency)}
          </p>
          <p className="text-base text-muted-foreground mt-1">
            Median: {formatCurrency(salaryRange.median, currency)}
          </p>
        </div>

        {/* Confidence score */}
        <div className="mt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted">
            <Target className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {confidence}% Confidence
            </span>
          </div>
        </div>
      </div>

      {/* What-If Slider */}
      <WhatIfSlider
        salaryRange={salaryRange}
        currency={currency}
        initialSalary={result.currentSalary}
      />

      {/* Salary Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 shadow-lg">
        <div className="overflow-x-auto">
          <div className="min-w-[320px]">
            <SalaryChart
              salaryRange={salaryRange}
              currentSalary={result.currentSalary}
              currency={currency}
              verdict={verdict}
            />
          </div>
        </div>
      </div>

      {/* AI Reasoning */}
      {reasoning && (
        <div className="bg-terra-50 dark:bg-terra-900/20 border border-terra-100 dark:border-terra-900 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <Brain className="h-6 w-6 text-terra-600 dark:text-terra-500 mt-1 shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-terra-900 dark:text-foreground mb-2">
                AI Analysis
              </h3>
              <p className="text-foreground leading-relaxed">
                {reasoning}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-6 w-6 text-amber-500" />
              <h3 className="text-xl font-bold text-foreground">
                Recommendations
              </h3>
            </div>
            <span className="text-sm text-muted-foreground">
              {checkedItems.size} of {recommendations.length} done
            </span>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec, index) => {
              const isChecked = checkedItems.has(index);

              return (
                <button
                  key={index}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => toggleChecked(index)}
                  className="w-full flex items-start gap-3 p-4 bg-cream-50 dark:bg-muted rounded-lg text-left cursor-pointer hover:bg-cream-100 dark:hover:bg-accent transition-colors"
                >
                  <div
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                      isChecked
                        ? "bg-sage-500"
                        : "bg-terra-100 dark:bg-terra-900/50"
                    }`}
                  >
                    {isChecked ? (
                      <Check className="h-4 w-4 text-white" />
                    ) : (
                      <span className="text-sm font-semibold text-terra-600 dark:text-terra-400">
                        {index + 1}
                      </span>
                    )}
                  </div>
                  <p
                    className={`leading-relaxed transition-colors ${
                      isChecked
                        ? "text-muted-foreground line-through"
                        : "text-foreground"
                    }`}
                  >
                    {rec}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Advanced Analytics Section */}
      {(result.marketPosition ||
        result.earningProjection ||
        result.topSkillImpacts ||
        result.locationComparisons ||
        result.industryBenchmarks ||
        result.timeToTarget) && (
        <>
          {/* Section Header */}
          <div className="text-center pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-terra-50 to-sage-50 dark:from-terra-900/20 dark:to-sage-900/20 rounded-full border border-terra-200 dark:border-terra-800 mb-4">
              <BarChart3 className="h-5 w-5 text-terra-600 dark:text-terra-400" />
              <span className="font-semibold text-terra-900 dark:text-terra-100">Advanced Analytics</span>
            </div>
            <h2 className="text-3xl font-black text-foreground mb-2">
              Your Career Insights
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comprehensive analysis to help you make informed career decisions
            </p>
          </div>

          {/* Analytics Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.marketPosition && (
              <MarketPositionCard data={result.marketPosition} currency={currency} />
            )}

            {result.earningProjection && (
              <EarningProjectionCard data={result.earningProjection} currency={currency} />
            )}

            {result.topSkillImpacts && result.topSkillImpacts.length > 0 && (
              <SkillImpactCard data={result.topSkillImpacts} currency={currency} />
            )}

            {result.locationComparisons && result.locationComparisons.length > 0 && (
              <LocationComparisonCard
                data={result.locationComparisons}
                currency={currency}
                userLocation={result.marketPosition ? "Your Location" : "Current"}
              />
            )}

            {result.industryBenchmarks && result.industryBenchmarks.length > 0 && (
              <IndustryBenchmarkCard data={result.industryBenchmarks} currency={currency} />
            )}

            {result.timeToTarget && (
              <TimeToTargetCard data={result.timeToTarget} currency={currency} />
            )}
          </div>
        </>
      )}

      {/* Share Section */}
      <div className="bg-cream-50 dark:bg-muted rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold text-foreground mb-2">
          Share Your Results
        </h3>
        <p className="text-muted-foreground mb-6">
          Help others discover their true market value
        </p>
        <ShareButtons result={result} />
      </div>
    </div>
  );
}
