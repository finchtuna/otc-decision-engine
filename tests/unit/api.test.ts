/**
 * Unit tests for Claude API integration.
 * Mocks the Anthropic SDK to test without real API calls.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { SYMPTOM_MATCHING_PROMPT, RECOMMENDATION_FORMATTING_PROMPT } from "../../src/api/prompts.js";

// Mock the Anthropic SDK
const mockCreate = vi.fn();
vi.mock("@anthropic-ai/sdk", () => {
  return {
    default: class MockAnthropic {
      messages = { create: mockCreate };
    },
  };
});

// Import AFTER mock is set up
import { interpretSymptoms, formatRecommendation } from "../../src/api/anthropic.js";

beforeEach(() => {
  mockCreate.mockReset();
});

describe("interpretSymptoms", () => {
  it("returns valid SymptomInterpretation from API response", async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            normalizedTerms: ["headache", "head pain", "cephalgia"],
            suggestedCategory: "pain",
            primaryComplaint: "headache",
          }),
        },
      ],
    });

    const result = await interpretSymptoms("my head is killing me");

    expect(result.normalizedTerms).toEqual(["headache", "head pain", "cephalgia"]);
    expect(result.suggestedCategory).toBe("pain");
    expect(result.primaryComplaint).toBe("headache");
    expect(result.context).toBeUndefined();
  });

  it("sends correct model and prompt structure", async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            normalizedTerms: ["fever"],
            primaryComplaint: "fever",
          }),
        },
      ],
    });

    await interpretSymptoms("I'm burning up");

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "claude-sonnet-4-5-20250929",
        system: SYMPTOM_MATCHING_PROMPT,
        messages: [{ role: "user", content: "I'm burning up" }],
      })
    );
  });

  it("falls back to tokenized terms when API fails", async () => {
    mockCreate.mockRejectedValueOnce(new Error("API key invalid"));

    const result = await interpretSymptoms("my head is killing me");

    expect(result.normalizedTerms).toContain("head");
    expect(result.normalizedTerms).toContain("killing");
    expect(result.primaryComplaint).toBe("my head is killing me");
    expect(result.context).toContain("Fallback");
    expect(result.context).toContain("API key invalid");
  });

  it("falls back when response JSON is malformed", async () => {
    mockCreate.mockResolvedValueOnce({
      content: [{ type: "text", text: "not valid json{{{" }],
    });

    const result = await interpretSymptoms("stomach ache");

    expect(result.normalizedTerms).toContain("stomach");
    expect(result.normalizedTerms).toContain("ache");
    expect(result.context).toContain("Fallback");
  });

  it("falls back when response is missing required fields", async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: "text",
          text: JSON.stringify({ suggestedCategory: "pain" }), // missing normalizedTerms
        },
      ],
    });

    const result = await interpretSymptoms("sore throat");

    expect(result.normalizedTerms).toContain("sore");
    expect(result.normalizedTerms).toContain("throat");
    expect(result.context).toContain("Fallback");
  });

  it("falls back when API returns empty content", async () => {
    mockCreate.mockResolvedValueOnce({ content: [] });

    const result = await interpretSymptoms("runny nose");

    expect(result.normalizedTerms.length).toBeGreaterThan(0);
    expect(result.context).toContain("Fallback");
  });
});

describe("formatRecommendation", () => {
  it("returns formatted string from API response", async () => {
    mockCreate.mockResolvedValueOnce({
      content: [
        {
          type: "text",
          text: "Here is your recommendation:\n\n**Acetaminophen (Tylenol)** — Take 500-1000mg every 4-6 hours.",
        },
      ],
    });

    const result = await formatRecommendation('{"drug": "acetaminophen"}');

    expect(result).toContain("Acetaminophen");
    expect(result).toContain("Tylenol");
  });

  it("sends correct prompt structure", async () => {
    mockCreate.mockResolvedValueOnce({
      content: [{ type: "text", text: "formatted output" }],
    });

    await formatRecommendation('{"test": true}');

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        system: RECOMMENDATION_FORMATTING_PROMPT,
        messages: [{ role: "user", content: '{"test": true}' }],
      })
    );
  });

  it("returns raw JSON as fallback when API fails", async () => {
    mockCreate.mockRejectedValueOnce(new Error("Network error"));

    const input = '{"drug": "ibuprofen", "dose": "200mg"}';
    const result = await formatRecommendation(input);

    expect(result).toBe(input);
  });
});

describe("prompt safety constraints", () => {
  it("SYMPTOM_MATCHING_PROMPT prohibits clinical content generation", () => {
    expect(SYMPTOM_MATCHING_PROMPT).toContain("MUST NOT");
    expect(SYMPTOM_MATCHING_PROMPT).toContain("Suggest any diagnoses");
    expect(SYMPTOM_MATCHING_PROMPT).toContain("Recommend any treatments");
    expect(SYMPTOM_MATCHING_PROMPT).toContain("not a clinician");
  });

  it("RECOMMENDATION_FORMATTING_PROMPT prohibits adding clinical info", () => {
    expect(RECOMMENDATION_FORMATTING_PROMPT).toContain("MUST NOT");
    expect(RECOMMENDATION_FORMATTING_PROMPT).toContain("Add any clinical information not in the JSON");
    expect(RECOMMENDATION_FORMATTING_PROMPT).toContain("not a clinician");
  });
});
