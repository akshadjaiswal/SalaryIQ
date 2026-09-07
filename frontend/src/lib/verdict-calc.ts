import type { SalaryRange, Verdict } from "@/types";

/**
 * Determine verdict + difference-from-median percentage for a given
 * salary against a market range. Shared by the analyze API route (real
 * submitted salary) and the results page's what-if slider (hypothetical
 * salary) so both use identical thresholds.
 */
export function calculateVerdict(
  salary: number,
  salaryRange: SalaryRange
): { verdict: Verdict; difference: number } {
  const { min, median, max } = salaryRange;
  const difference = ((salary - median) / median) * 100;

  let verdict: Verdict;

  if (salary >= min && salary <= max) {
    // Within range - check how far from median
    const percentFromMedian = Math.abs(difference);

    if (percentFromMedian <= 25) {
      verdict = "fair"; // Within ±25% of median is fair
    } else if (salary < median) {
      verdict = "underpaid"; // More than 25% below median
    } else {
      verdict = "overpaid"; // More than 25% above median
    }
  } else if (salary < min) {
    verdict = "underpaid"; // Below minimum
  } else {
    verdict = "overpaid"; // Above maximum
  }

  return { verdict, difference };
}
