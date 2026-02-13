/**
 * Triage Flow
 *
 * Presents triage questions from the matched condition and checks answers
 * against exclusion criteria. Uses structured yes/no format (Correction #5).
 * Checks exclusions in priority order (Correction #2).
 */

import type { Condition } from "../types/database.js";
import type {
  PatientIntake,
  TriageAnswer,
  TriageResult,
} from "../types/intake.js";

/**
 * Get triage questions for a condition.
 * Prefers layman_triage_questions when available.
 */
export function getTriageQuestions(condition: Condition): string[] {
  return condition.layman_triage_questions?.length
    ? condition.layman_triage_questions
    : condition.triage_questions ?? [];
}

/**
 * Evaluate triage answers against exclusion criteria.
 *
 * Exclusion checking priority (Correction #2 — ordered by severity):
 * 1. Universal red flags → always referral
 * 2. Age-based exclusions (most restrictive first: <3mo before 3-6mo)
 * 3. Pregnancy/breastfeeding exclusions (structured matching — Correction #1)
 * 4. Elderly/Beers exclusions
 * 5. Immunocompromised exclusions
 * 6. Duration-based exclusions
 */
export function evaluateTriage(
  condition: Condition,
  answers: TriageAnswer[],
  intake: PatientIntake,
  universalRedFlags: string[]
): TriageResult {
  const matchedExclusions: string[] = [];

  // 1. Check universal red flags against symptom description
  const redFlagMatches = checkUniversalRedFlags(
    intake.symptomDescription,
    universalRedFlags
  );
  if (redFlagMatches.length > 0) {
    return {
      answers,
      outcome: "emergency",
      referralReason: `Universal red flag detected: ${redFlagMatches[0]}`,
      matchedExclusions: redFlagMatches,
    };
  }

  // Also check triage answers for red flags
  for (const answer of answers) {
    if (!answer.answer) continue; // only "yes" triggers exclusion

    const questionLower = answer.question.toLowerCase();

    // Check if answer matches a universal red flag
    for (const flag of universalRedFlags) {
      if (
        questionLower.includes(flag.toLowerCase().substring(0, 20)) ||
        flag.toLowerCase().includes(questionLower.substring(0, 20))
      ) {
        matchedExclusions.push(flag);
      }
    }
  }

  if (matchedExclusions.length > 0) {
    return {
      answers,
      outcome: "emergency",
      referralReason: `Red flag triggered: ${matchedExclusions[0]}`,
      matchedExclusions,
    };
  }

  // 2. Age-based exclusions (most restrictive first)
  const ageExclusions = checkAgeExclusions(condition, intake);
  if (ageExclusions.length > 0) {
    const isEmergency =
      intake.age.inMonths < 3 &&
      ageExclusions.some(
        (e) =>
          e.toLowerCase().includes("infant") ||
          e.toLowerCase().includes("<3") ||
          e.toLowerCase().includes("< 3")
      );
    return {
      answers,
      outcome: isEmergency ? "emergency" : "refer",
      referralReason: ageExclusions[0],
      matchedExclusions: ageExclusions,
    };
  }

  // 3. Pregnancy/breastfeeding exclusions (Correction #1)
  if (
    intake.pregnancyStatus === "pregnant" ||
    intake.pregnancyStatus === "unknown" ||
    intake.breastfeeding
  ) {
    const pregnancyExclusions = checkPregnancyExclusions(
      condition,
      answers,
      intake
    );
    if (pregnancyExclusions.length > 0) {
      return {
        answers,
        outcome: "refer",
        referralReason: pregnancyExclusions[0],
        matchedExclusions: pregnancyExclusions,
      };
    }
  }

  // 4. Elderly exclusions
  if (intake.age.inMonths >= 780) {
    const elderlyExclusions = checkElderlyExclusions(condition, intake);
    if (elderlyExclusions.length > 0) {
      return {
        answers,
        outcome: "refer",
        referralReason: elderlyExclusions[0],
        matchedExclusions: elderlyExclusions,
      };
    }
  }

  // 5. Immunocompromised exclusions
  const immunoExclusions = checkImmunocompromisedExclusions(condition, intake);
  if (immunoExclusions.length > 0) {
    return {
      answers,
      outcome: "refer",
      referralReason: immunoExclusions[0],
      matchedExclusions: immunoExclusions,
    };
  }

  // 6. Duration-based exclusions — check if symptom duration exceeds max
  const durationExclusion = checkDurationExclusion(condition, intake);
  if (durationExclusion) {
    return {
      answers,
      outcome: "refer",
      referralReason: durationExclusion,
      matchedExclusions: [durationExclusion],
    };
  }

  // 7. Check condition-specific exclusions against triage answers
  const conditionExclusions = checkConditionExclusions(condition, answers);
  if (conditionExclusions.length > 0) {
    return {
      answers,
      outcome: "refer",
      referralReason: conditionExclusions[0],
      matchedExclusions: conditionExclusions,
    };
  }

  return {
    answers,
    outcome: "proceed",
    matchedExclusions: [],
  };
}

/**
 * Check if patient's symptoms match universal red flags.
 * Any match = immediate referral regardless of condition.
 */
export function checkUniversalRedFlags(
  symptomText: string,
  redFlags: string[]
): string[] {
  const matched: string[] = [];
  const textLower = symptomText.toLowerCase();

  // Key phrases to match from universal red flags
  const keyPhrases: Record<string, string[]> = {
    "Symptoms in infant < 3 months with fever": [
      "infant",
      "baby",
      "newborn",
      "3 month",
    ],
    "Difficulty breathing or swallowing": [
      "difficulty breathing",
      "can't breathe",
      "trouble breathing",
      "difficulty swallowing",
      "can't swallow",
    ],
    "Signs of severe allergic reaction (swelling of face/throat, difficulty breathing, widespread hives)":
      [
        "swelling of face",
        "swelling of throat",
        "throat swelling",
        "face swelling",
        "widespread hives",
        "anaphylaxis",
        "allergic reaction",
        "severe allergic",
      ],
    "Blood in stool, vomit, or urine": [
      "blood in stool",
      "bloody stool",
      "blood in vomit",
      "vomiting blood",
      "blood in urine",
      "bloody urine",
    ],
    "Chest pain or pressure": [
      "chest pain",
      "chest pressure",
      "chest tightness",
    ],
    "Sudden severe headache (worst of life)": [
      "worst headache",
      "worst of life",
      "thunderclap",
      "sudden severe headache",
    ],
    "Confusion or altered mental status": [
      "confusion",
      "confused",
      "altered mental",
      "disoriented",
    ],
    "Unexplained weight loss accompanying any symptom": [
      "unexplained weight loss",
    ],
  };

  for (const flag of redFlags) {
    const phrases = keyPhrases[flag];
    if (phrases) {
      if (flag === "Symptoms in infant < 3 months with fever") {
        const infantTerms = ["infant", "baby", "newborn", "3 month"];
        const feverTerms = ["fever", "temperature", "febrile"];
        const hasInfantTerm = infantTerms.some((p) => textLower.includes(p));
        const hasFeverTerm = feverTerms.some((p) => textLower.includes(p));

        if (hasInfantTerm && hasFeverTerm) {
          matched.push(flag);
        }
        continue;
      }

      if (phrases.some((p) => textLower.includes(p))) {
        matched.push(flag);
      }
    } else {
      // Fallback: check if the red flag text appears in symptoms
      const flagWords = flag
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const wordMatches = flagWords.filter((w) => textLower.includes(w));
      if (wordMatches.length >= Math.min(2, flagWords.length)) {
        matched.push(flag);
      }
    }
  }

  return matched;
}

/** Check age-based exclusions from condition */
function checkAgeExclusions(
  condition: Condition,
  intake: PatientIntake
): string[] {
  const matched: string[] = [];

  for (const exclusion of condition.exclusions_for_self_treatment) {
    const lower = exclusion.toLowerCase();

    // Infant <3 months with fever
    if (
      intake.age.inMonths < 3 &&
      (lower.includes("infant") || lower.includes("<3") || lower.includes("< 3"))
    ) {
      matched.push(exclusion);
    }

    // Age-specific exclusions with numbers
    const ageMatch = lower.match(/(?:age\s*[<>]|under\s+|<\s*)(\d+)/);
    if (ageMatch) {
      const thresholdYears = parseInt(ageMatch[1], 10);
      if (intake.age.inYears < thresholdYears) {
        matched.push(exclusion);
      }
    }

    // Newborn / neonate exclusions
    if (intake.age.bracket === "neonate" && (lower.includes("newborn") || lower.includes("neonate"))) {
      matched.push(exclusion);
    }
  }

  return matched;
}

/** Check pregnancy exclusions (Correction #1: structured matching) */
function checkPregnancyExclusions(
  condition: Condition,
  answers: TriageAnswer[],
  intake: PatientIntake
): string[] {
  const matched: string[] = [];

  for (const exclusion of condition.exclusions_for_self_treatment) {
    const lower = exclusion.toLowerCase();

    const mentionsPregnancy = lower.includes("pregnan");
    const mentionsBreastfeeding =
      lower.includes("breastfeed") ||
      lower.includes("nursing") ||
      lower.includes("lactation");
    const mentionsPregnancyOrBreastfeeding =
      lower.includes("pregnant or breastfeeding") ||
      lower.includes("pregnancy or breastfeeding");

    if (
      !mentionsPregnancy &&
      !mentionsBreastfeeding &&
      !mentionsPregnancyOrBreastfeeding
    ) continue;

    // Correction #1: "Pregnant with new or changed headache pattern"
    // Only refer if triage confirms NEW/CHANGED pattern
    if (
      mentionsPregnancy &&
      (lower.includes("new") || lower.includes("changed") || lower.includes("pattern"))
    ) {
      // Look for a triage answer about headache pattern changes
      const patternQuestion = answers.find(
        (a) =>
          a.question.toLowerCase().includes("pattern") ||
          a.question.toLowerCase().includes("new") ||
          a.question.toLowerCase().includes("change") ||
          a.question.toLowerCase().includes("first time")
      );

      if (patternQuestion && patternQuestion.answer === true) {
        matched.push(exclusion);
      }
      // If no relevant triage question was asked or answer is no, skip this exclusion
      continue;
    }

    // Generic pregnancy exclusion
    if (
      mentionsPregnancy &&
      (intake.pregnancyStatus === "pregnant" || intake.pregnancyStatus === "unknown")
    ) {
      matched.push(exclusion);
      continue;
    }

    if (
      intake.breastfeeding &&
      (mentionsBreastfeeding || mentionsPregnancyOrBreastfeeding)
    ) {
      matched.push(exclusion);
    }
  }

  return matched;
}

/** Check elderly-specific exclusions */
function checkElderlyExclusions(
  condition: Condition,
  _intake: PatientIntake
): string[] {
  const matched: string[] = [];

  for (const exclusion of condition.exclusions_for_self_treatment) {
    const lower = exclusion.toLowerCase();
    if (
      lower.includes("elderly") ||
      lower.includes(">65") ||
      lower.includes(">=65") ||
      lower.includes("≥65") ||
      lower.includes("65 years") ||
      lower.includes(">50 years")
    ) {
      matched.push(exclusion);
    }
  }

  return matched;
}

/** Check immunocompromised exclusions */
function checkImmunocompromisedExclusions(
  condition: Condition,
  intake: PatientIntake
): string[] {
  const isImmunocompromised = intake.medicalConditions.some((c) => {
    const lower = c.toLowerCase();
    return (
      lower.includes("immunocompromised") ||
      lower.includes("immunosuppressed") ||
      lower.includes("hiv") ||
      lower.includes("aids") ||
      lower.includes("transplant") ||
      lower.includes("chemotherapy") ||
      lower.includes("immunodeficiency")
    );
  });

  if (!isImmunocompromised) return [];

  const matched: string[] = [];
  for (const exclusion of condition.exclusions_for_self_treatment) {
    const lower = exclusion.toLowerCase();
    if (
      lower.includes("immunocompromised") ||
      lower.includes("immunosuppressed") ||
      lower.includes("immune")
    ) {
      matched.push(exclusion);
    }
  }

  // For fever/infection conditions, immunocompromised patients should be referred
  const conditionLower = condition.condition_name.toLowerCase();
  if (
    isImmunocompromised &&
    (conditionLower.includes("fever") ||
      conditionLower.includes("cold") ||
      conditionLower.includes("cough") ||
      conditionLower.includes("flu") ||
      conditionLower.includes("sore throat") ||
      conditionLower.includes("infection"))
  ) {
    if (matched.length === 0) {
      matched.push(
        "Immunocompromised patients with infection symptoms should seek medical evaluation."
      );
    }
  }

  return matched;
}

/** Check if symptom duration exceeds max self-treatment duration */
function checkDurationExclusion(
  condition: Condition,
  intake: PatientIntake
): string | null {
  if (!intake.symptomDuration) return null;

  const exclusion = condition.exclusions_for_self_treatment.find((e) =>
    e.toLowerCase().includes("worsening") ||
    e.toLowerCase().includes("max") ||
    e.toLowerCase().includes("duration")
  );

  // Parse max duration from condition
  const maxDuration = condition.max_self_treatment_duration.toLowerCase();
  const durationDays = parseMaxDurationToDays(maxDuration, intake.age.inYears);
  const symptomDays = parseDurationToDays(intake.symptomDuration.toLowerCase());

  if (durationDays > 0 && symptomDays > 0 && symptomDays > durationDays) {
    return exclusion ??
      `Symptoms have exceeded the maximum self-treatment duration of ${condition.max_self_treatment_duration}.`;
  }

  return null;
}

/** Parse a duration string like "10 days", "2 weeks" into days */
function parseDurationToDays(duration: string): number {
  const match = duration.match(/(\d+)\s*(hour|day|week|month)/);
  if (!match) return 0;

  const value = parseInt(match[1], 10);
  if (match[2].startsWith("hour")) return value / 24;
  if (match[2].startsWith("week")) return value * 7;
  if (match[2].startsWith("month")) return value * 30;
  return value;
}

function parseMaxDurationToDays(
  duration: string,
  ageInYears: number
): number {
  const pediatricMatch = duration.match(
    /(\d+)\s*(hour|day|week|month)\w*\s*children\s*<\s*(\d+)\s*years?/
  );
  if (pediatricMatch) {
    const threshold = parseInt(pediatricMatch[3], 10);
    if (ageInYears < threshold) {
      return parseDurationToDays(`${pediatricMatch[1]} ${pediatricMatch[2]}`);
    }
  }

  const adultMatch = duration.match(/(\d+)\s*(hour|day|week|month)\w*\s*adults?/);
  if (adultMatch) {
    return parseDurationToDays(`${adultMatch[1]} ${adultMatch[2]}`);
  }

  return parseDurationToDays(duration);
}

/** Check condition-specific exclusions against triage answers */
function checkConditionExclusions(
  condition: Condition,
  answers: TriageAnswer[]
): string[] {
  const matched: string[] = [];

  // Check if any "yes" answer matches an exclusion criterion
  for (const answer of answers) {
    if (!answer.answer) continue; // only "yes" triggers exclusions

    const questionLower = answer.question.toLowerCase();

    for (const exclusion of condition.exclusions_for_self_treatment) {
      const exclusionLower = exclusion.toLowerCase();

      // Extract key medical terms from exclusion for matching
      const exclusionTerms = exclusionLower
        .split(/[\s,;]+/)
        .filter((w) => w.length > 4);

      const questionTerms = questionLower
        .split(/[\s,;?]+/)
        .filter((w) => w.length > 4);

      // Match if significant overlap in medical terms
      const commonTerms = exclusionTerms.filter((t) =>
        questionTerms.some(
          (q) => q.includes(t) || t.includes(q)
        )
      );

      if (commonTerms.length >= 2) {
        matched.push(exclusion);
      }
    }
  }

  return [...new Set(matched)];
}

