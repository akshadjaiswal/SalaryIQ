"use client";

import Link from "next/link";
import { TrendingUp, Clock, MapPin, ChevronRight } from "lucide-react";
import { useSalaryStore, selectAnalysisHistory } from "@/stores/salary-store";
import { verdictConfig } from "@/lib/verdict-config";
import { formatCurrency, formatPercentage, formatRelativeTime } from "@/lib/utils";

// ============================================
// HISTORY PAGE
// ============================================

export default function HistoryPage() {
  const history = useSalaryStore(selectAnalysisHistory);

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
            <Link
              href="/"
              className="text-muted-foreground hover:text-terra-500 font-medium transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <section className="container mx-auto px-4 pt-12 pb-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-foreground mb-4">
              Your Analysis History
            </h1>
            <p className="text-lg text-muted-foreground">
              Revisit your past salary analyses
            </p>
          </div>

          {history.length === 0 ? (
            /* Empty state */
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-cream-300 text-center">
              <div className="w-16 h-16 bg-terra-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Clock className="h-8 w-8 text-terra-500" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                No analyses yet
              </h2>
              <p className="text-muted-foreground mb-6">
                Run your first salary analysis to see it show up here.
              </p>
              <Link
                href="/analyze"
                className="inline-flex items-center gap-2 px-6 py-3 bg-terra-500 hover:bg-terra-600 text-white rounded-lg font-semibold transition-all duration-200 hover:shadow-lg"
              >
                Analyze My Salary
              </Link>
            </div>
          ) : (
            /* History list */
            <div className="space-y-3">
              {history.map((entry) => {
                const config = verdictConfig[entry.verdict];
                const Icon = config.icon;

                return (
                  <Link
                    key={entry.id}
                    href={`/results/${entry.id}`}
                    className="flex items-center gap-4 bg-white rounded-2xl p-5 border border-cream-300 shadow-sm hover:shadow-lg hover:border-sage-500 transition-all duration-200 cursor-pointer"
                  >
                    <div
                      className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center ${config.bg}`}
                    >
                      <Icon className={`h-5 w-5 ${config.text}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {entry.jobTitle || "Salary Analysis"}
                      </p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{entry.location || "Unknown location"}</span>
                      </div>
                    </div>

                    <div className="hidden sm:flex flex-col items-end shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.badge}`}>
                        {config.title}
                      </span>
                      <span className="text-sm text-muted-foreground mt-1">
                        {formatCurrency(entry.salaryRange.median, entry.currency)} · {formatPercentage(entry.difference)}
                      </span>
                    </div>

                    <div className="flex flex-col items-end shrink-0 text-right">
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(entry.createdAt)}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground mt-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
