/**
 * Allergies — 6 Tests
 *
 * Tests drug allergy filtering.
 */

import { describe, it, expect } from "vitest";

describe("Allergies — Drug Allergy Filtering", () => {
  it.todo("Filters exact ingredient match (allergy to ibuprofen → no ibuprofen)");
  it.todo("Filters drug class match (allergy to NSAIDs → no ibuprofen, naproxen, aspirin)");
  it.todo("Does not over-filter (allergy to penicillin → OTC ingredients unaffected)");
  it.todo("Multiple allergies → cumulative filtering");
  it.todo("Allergy to aspirin → also flags cross-reactivity with other NSAIDs");
  it.todo("Allergy to acetaminophen → falls back to NSAIDs if not otherwise contraindicated");
});
