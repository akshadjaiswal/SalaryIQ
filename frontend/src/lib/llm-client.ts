/**
 * Multi-provider LLM client with automatic fallback
 * Provider chain: Groq (primary) → Gemini 2.0 Flash → Gemini 2.5 Flash
 */

import type { SalaryFormData, GeminiAnalysisResponse } from "@/types";
import { generateGroqAnalysis, isGroqAPIError } from "./groq";
import { buildPrompt, analyzeSalary } from "./gemini";

export interface LLMProvider {
  name: string;
  generate: (prompt: string) => Promise<GeminiAnalysisResponse>;
}

/**
 * Analyze salary with multi-provider fallback
 * Tries Groq first, falls back to Gemini models if needed
 */
export async function analyzeSalaryMultiProvider(
  data: SalaryFormData
): Promise<GeminiAnalysisResponse> {
  const prompt = buildPrompt(data);
  let lastError: Error | null = null;

  // 1. Try Groq first (primary provider)
  if (process.env.GROQ_API_KEY) {
    try {
      console.log("🚀 Using Groq as primary provider");
      const result = await generateGroqAnalysis(prompt);
      console.log("✅ Groq succeeded");
      return result;
    } catch (error) {
      lastError = error as Error;
      console.warn("⚠️  Groq failed, falling back to Gemini:", error);

      // If rate limited, don't try other providers immediately
      if (isGroqAPIError(error) && error.isRateLimited) {
        console.log("🔴 Groq rate limited, trying Gemini fallback");
      }
    }
  } else {
    console.log("ℹ️  GROQ_API_KEY not set, skipping Groq");
  }

  // 2. Fallback to Gemini (tries all Gemini models)
  if (process.env.GEMINI_API_KEY) {
    try {
      console.log("🚀 Falling back to Gemini models");
      const result = await analyzeSalary(data);
      console.log("✅ Gemini succeeded");
      return result;
    } catch (error) {
      lastError = error as Error;
      console.error("❌ Gemini also failed:", error);
    }
  } else {
    console.error("🔴 GEMINI_API_KEY not set, no fallback available");
  }

  // All providers failed
  console.error("💥 All LLM providers failed");

  // Throw the most recent error
  if (lastError instanceof SyntaxError) {
    throw new Error("Failed to parse AI response. Please try again.");
  }

  throw (
    lastError ||
    new Error("All AI providers failed. Please check your API keys and try again later.")
  );
}

/**
 * Retry wrapper with exponential backoff
 */
export async function analyzeSalaryWithRetry(
  data: SalaryFormData,
  maxRetries: number = 3
): Promise<GeminiAnalysisResponse> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await analyzeSalaryMultiProvider(data);
    } catch (error) {
      lastError = error as Error;
      console.error(`Attempt ${attempt + 1}/${maxRetries} failed:`, error);

      // Don't retry on configuration errors
      if (
        error instanceof Error &&
        (error.message.includes("API key not configured") ||
          error.message.includes("check your API keys"))
      ) {
        throw error;
      }

      // Wait before retrying (exponential backoff: 1s, 2s, 4s)
      if (attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`⏳ Waiting ${delay}ms before retry...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error("Analysis failed after multiple retries");
}
