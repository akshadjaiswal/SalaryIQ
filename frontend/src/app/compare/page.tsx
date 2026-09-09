"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { TrendingUp, MapPin, Target } from "lucide-react";
import { useSalaryStore, selectAnalysisHistory } from "@/stores/salary-store";
import { verdictConfig } from "@/lib/verdict-config";
import { formatCurrency, formatPercentage, formatRelativeTime } from "@/lib/utils";
import type { AnalysisResult } from "@/types";

// ============================================
// COMPARE PAGE
// ============================================

function ComparisonCard({ entry }: { entry: AnalysisResult }) {
  const config = verdictConfig[entry.verdict];
  const Icon = config.icon;

  return (
    <div className={`${config.bg} ${config.border} border-2 rounded-2xl p-6 text-center`}>
      <p className="font-semibold text-foreground truncate mb-1">
        {entry.jobTitle || "Salary Analysis"}
      </p>
      <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mb-4">
        <MapPin className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{entry.location || "Unknown location"}</span>
      </div>

      <div className="flex justify-center mb-3">
        <Icon className={`h-10 w-10 ${config.text}`} />
      </div>

      <p className={`text-xl font-black mb-1 ${config.text}`}>{config.title}</p>
      <p className="text-lg font-bold text-foreground mb-4">
        {formatPercentage(entry.difference)} vs median
      </p>

      <div className="pt-4 border-t border-border text-left space-y-1">
        <p className="text-sm text-muted-foreground">Market Salary Range</p>
        <p className="font-semibold text-foreground">
          {formatCurrency(entry.salaryRange.min, entry.currency)} -{" "}
          {formatCurrency(entry.salaryRange.max, entry.currency)}
        </p>
        <p className="text-sm text-muted-foreground">
          Median: {formatCurrency(entry.salaryRange.median, entry.currency)}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted">
          <Target className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">{entry.confidence}% Confidence</span>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-4">{formatRelativeTime(entry.createdAt)}</p>

      <Link
        href={`/results/${entry.id}`}
        className="inline-block mt-4 text-sm font-medium text-terra-500 hover:text-terra-600 transition-colors"
      >
        View full analysis →
      </Link>
    </div>
  );
}

function ComparePageContent() {
  const searchParams = useSearchParams();
  const idA = searchParams.get("a");
  const idB = searchParams.get("b");
  const history = useSalaryStore(selectAnalysisHistory);

  const entryA = history.find((entry) => entry.id === idA);
  const entryB = history.find((entry) => entry.id === idB);

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Navigation */}
      <nav className="border-b border-cream-300 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-terra-500" />
              <span className="text-2xl font-black text-foreground">SalaryIQ</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/history"
                className="text-muted-foreground hover:text-terra-500 font-medium transition-colors"
              >
                History
              </Link>
              <Link
                href="/"
                className="text-muted-foreground hover:text-terra-500 font-medium transition-colors"
              >
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="container mx-auto px-4 pt-12 pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-foreground mb-4">
              Compare Analyses
            </h1>
            <p className="text-lg text-muted-foreground">
              Side-by-side comparison of two past analyses
            </p>
          </div>

          {entryA && entryB ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ComparisonCard entry={entryA} />
              <ComparisonCard entry={entryB} />
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-cream-300 text-center">
              <h2 className="text-xl font-bold text-foreground mb-2">
                One or both analyses are no longer available
              </h2>
              <p className="text-muted-foreground mb-6">
                They may have expired from your history. Pick two analyses to compare again.
              </p>
              <Link
                href="/history"
                className="inline-flex items-center gap-2 px-6 py-3 bg-terra-500 hover:bg-terra-600 text-white rounded-lg font-semibold transition-all duration-200 hover:shadow-lg"
              >
                Back to History
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={null}>
      <ComparePageContent />
    </Suspense>
  );
}
