import { NextResponse } from "next/server";
import { getConditions } from "@/lib/engine-server";

export async function GET() {
  try {
    const conditions = getConditions();
    const slim = conditions.map((c) => ({
      conditionId: c.condition_id,
      conditionName: c.condition_name,
      category: c.category,
    }));
    return NextResponse.json({ conditions: slim });
  } catch (err) {
    console.error("Conditions error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
