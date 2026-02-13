import { NextResponse } from "next/server";
import { match } from "@/lib/engine-server";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_SYMPTOM_LENGTH = 1000;

export async function POST(request: Request) {
  try {
    // Rate limit: 20 requests per minute per IP (AI matching can be expensive)
    const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
    const limit = checkRateLimit(`match:${ip}`, 20, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before trying again." },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) },
        }
      );
    }

    const body = await request.json();
    const { symptomText, useAI = true } = body as { symptomText?: string; useAI?: boolean };

    if (!symptomText || typeof symptomText !== "string") {
      return NextResponse.json({ error: "symptomText must be a non-empty string" }, { status: 400 });
    }

    const trimmed = symptomText.trim();
    if (trimmed.length === 0) {
      return NextResponse.json({ error: "symptomText is required" }, { status: 400 });
    }
    if (trimmed.length > MAX_SYMPTOM_LENGTH) {
      return NextResponse.json(
        { error: `symptomText must be ${MAX_SYMPTOM_LENGTH} characters or less` },
        { status: 400 }
      );
    }

    const { matches, aiUsed } = await match(trimmed, useAI);

    const slimMatches = matches.map((m) => ({
      conditionId: m.condition.condition_id,
      conditionName: m.condition.condition_name,
      confidence: m.confidence,
      category: m.condition.category,
      matchedTerms: m.matchedTerms,
    }));

    return NextResponse.json({ matches: slimMatches, aiUsed });
  } catch (err) {
    console.error("Match error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
