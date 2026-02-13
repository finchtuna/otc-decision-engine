import { NextResponse } from "next/server";
import { getTriage } from "@/lib/engine-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { conditionId } = body as { conditionId?: string };

    if (!conditionId || typeof conditionId !== "string" || !conditionId.trim()) {
      return NextResponse.json({ error: "conditionId must be a non-empty string" }, { status: 400 });
    }

    const result = getTriage(conditionId.trim());
    return NextResponse.json(result);
  } catch (err) {
    console.error("Triage error:", err);
    const status = err instanceof Error && err.message.includes("not found") ? 404 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status }
    );
  }
}
