import { NextResponse } from "next/server";
import { recommend, buildPatientIntake } from "@/lib/engine-server";
import type { TriageAnswer } from "@/lib/engine-server";

const VALID_AGE_UNITS = ["days", "weeks", "months", "years"] as const;
const VALID_PREGNANCY = ["pregnant", "not_pregnant", "unknown"] as const;

interface RequestBody {
  intake?: {
    ageValue: number;
    ageUnit: string;
    currentMedications: string[];
    allergies: string[];
    pregnancyStatus: string;
    breastfeeding: boolean;
    medicalConditions: string[];
    symptomDescription: string;
    symptomDuration?: string;
  };
  conditionId?: string;
  triageAnswers?: { questionIndex: number; question: string; answer: boolean }[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const { intake: intakeData, conditionId, triageAnswers } = body;

    // Validate required fields
    if (!intakeData || typeof intakeData !== "object") {
      return NextResponse.json({ error: "intake object is required" }, { status: 400 });
    }
    if (!conditionId || typeof conditionId !== "string") {
      return NextResponse.json({ error: "conditionId is required" }, { status: 400 });
    }

    // Validate intake fields
    if (typeof intakeData.ageValue !== "number" || intakeData.ageValue <= 0) {
      return NextResponse.json({ error: "intake.ageValue must be a positive number" }, { status: 400 });
    }
    if (!VALID_AGE_UNITS.includes(intakeData.ageUnit as typeof VALID_AGE_UNITS[number])) {
      return NextResponse.json({ error: "intake.ageUnit must be days, weeks, months, or years" }, { status: 400 });
    }
    if (!VALID_PREGNANCY.includes(intakeData.pregnancyStatus as typeof VALID_PREGNANCY[number])) {
      return NextResponse.json({ error: "intake.pregnancyStatus must be pregnant, not_pregnant, or unknown" }, { status: 400 });
    }
    if (!Array.isArray(intakeData.currentMedications) || !Array.isArray(intakeData.allergies) || !Array.isArray(intakeData.medicalConditions)) {
      return NextResponse.json({ error: "currentMedications, allergies, and medicalConditions must be arrays" }, { status: 400 });
    }

    const patientIntake = buildPatientIntake({
      ...intakeData,
      ageUnit: intakeData.ageUnit as "days" | "weeks" | "months" | "years",
      pregnancyStatus: intakeData.pregnancyStatus as "pregnant" | "not_pregnant" | "unknown",
    });

    const engineAnswers: TriageAnswer[] = (triageAnswers ?? []).map((a) => ({
      questionIndex: a.questionIndex,
      question: a.question,
      answer: a.answer,
    }));

    const result = await recommend(patientIntake, conditionId.trim(), engineAnswers);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Recommend error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
