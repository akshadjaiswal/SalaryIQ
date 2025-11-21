/**
 * Groq API client - Primary LLM provider for salary analysis
 * Based on implementation from Explain Like I'm 5 project
 */

import Groq from "groq-sdk";
import type { SalaryFormData, GeminiAnalysisResponse } from "@/types";

export interface GroqConfig {
  model: string;
  temperature: number;
  maxTokens: number;
}

export const GROQ_CONFIG: GroqConfig = {
  model: "openai/gpt-oss-20b", // Meta Llama 3.1 70B - Fast and reliable
  temperature: 0.7,
  maxTokens: 4096, // Increased for analytics data
};

class GroqAPIError extends Error {
  readonly status?: number;
  readonly retryAfterMs?: number;

  constructor(message: string, status?: number, retryAfterMs?: number) {
    super(message);
    this.name = "GroqAPIError";
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }
}

let cachedClient: Groq | null = null;

function getGroqClient(): Groq {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  if (cachedClient) {
    return cachedClient;
  }

  cachedClient = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  return cachedClient;
}

/**
 * Generate salary analysis using Groq (non-streaming version)
 */
export async function generateGroqAnalysis(
  prompt: string
): Promise<GeminiAnalysisResponse> {
  const groq = getGroqClient();

  try {
    console.log("🔄 Trying Groq model:", GROQ_CONFIG.model);

    const response = await groq.chat.completions.create({
      model: GROQ_CONFIG.model,
      messages: [
        {
          role: "system",
          content:
            "You are an expert salary analyst with access to comprehensive market data. Respond with valid JSON only, no markdown formatting or additional text.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: GROQ_CONFIG.temperature,
      max_tokens: GROQ_CONFIG.maxTokens,
      response_format: { type: "json_object" },
    });

    const textContent = response.choices?.[0]?.message?.content?.trim();

    if (!textContent) {
      throw new GroqAPIError("Empty response from Groq API");
    }

    // Clean up response (remove markdown code blocks if present)
    let cleanedText = textContent;
    if (cleanedText.startsWith("```json")) {
      cleanedText = cleanedText
        .replace(/^```json\s*/, "")
        .replace(/```$/, "")
        .trim();
    } else if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText
        .replace(/^```\s*/, "")
        .replace(/```$/, "")
        .trim();
    }

    // Parse JSON response
    const analysisData: GeminiAnalysisResponse = JSON.parse(cleanedText);

    // Validate response structure
    if (
      !analysisData.min_salary ||
      !analysisData.median_salary ||
      !analysisData.max_salary ||
      !analysisData.verdict
    ) {
      throw new GroqAPIError("Invalid response structure from Groq");
    }

    // Validate verdict
    if (!["underpaid", "fair", "overpaid"].includes(analysisData.verdict)) {
      analysisData.verdict = "fair";
    }

    // Ensure confidence is between 0-100
    analysisData.confidence = Math.max(
      0,
      Math.min(100, analysisData.confidence || 75)
    );

    console.log("✅ Successfully used Groq model");
    return analysisData;
  } catch (error: any) {
    console.error("❌ Groq error:", error);

    // Extract status and retry information
    const status = error?.status || error?.response?.status;
    const retryAfterMs = error?.headers?.["retry-after"]
      ? parseInt(error.headers["retry-after"]) * 1000
      : undefined;

    // If JSON parsing failed, wrap it
    if (error instanceof SyntaxError) {
      throw new GroqAPIError(
        "Failed to parse Groq response as JSON",
        status,
        retryAfterMs
      );
    }

    throw new GroqAPIError(
      error?.message || "Groq API failed",
      status,
      retryAfterMs
    );
  }
}

export function isGroqAPIError(error: unknown): error is GroqAPIError {
  return error instanceof GroqAPIError;
}

export { GroqAPIError };
