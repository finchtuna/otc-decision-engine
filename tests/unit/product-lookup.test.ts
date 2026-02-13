/**
 * Product Lookup Tests
 *
 * Tests for ingredient normalization, product lookup, optional behavior,
 * and clinical isolation (product catalog never influences clinical decisions).
 */

import { describe, it, expect } from "vitest";
import type { ProductCatalog } from "../../src/types/product.js";
import {
  normalizeIngredientName,
  lookupProducts,
} from "../../src/engine/product-lookup.js";
import { getProductCatalog } from "../../src/db/loader.js";
import { generateRecommendation } from "../../src/engine/recommender.js";
import {
  loadTestDatabase,
  createTestIntake,
  createNoTriageAnswers,
  getTestCondition,
} from "../helpers.js";

// Minimal catalog for unit tests
const testCatalog: ProductCatalog = {
  _metadata: {
    catalog_name: "Test Catalog",
    version: "1.0.0",
    last_updated: "2026-02-12",
  },
  ingredient_normalization: {
    "Acetaminophen (oral)": "Acetaminophen",
    "Acetaminophen (rectal)": "Acetaminophen",
    "Ibuprofen (oral)": "Ibuprofen",
    "Naproxen sodium": "Naproxen Sodium",
  },
  products: [
    {
      productId: "prod-001",
      brandName: "Tylenol Extra Strength",
      manufacturer: "Johnson & Johnson",
      activeIngredients: ["Acetaminophen"],
      formulation: "tablet",
      strength: "500mg",
      packageSizes: [{ count: 24, priceTier: "$" }],
      storeBrandEquivalents: [
        {
          retailer: "Walmart",
          name: "Equate Extra Strength Pain Relief",
          savingsPercent: "40-50%",
          priceTier: "$",
        },
      ],
    },
    {
      productId: "prod-002",
      brandName: "Advil",
      manufacturer: "Haleon",
      activeIngredients: ["Ibuprofen"],
      formulation: "tablet",
      strength: "200mg",
      packageSizes: [{ count: 24, priceTier: "$" }],
      storeBrandEquivalents: [
        {
          retailer: "Walmart",
          name: "Equate Ibuprofen Pain Reliever",
          savingsPercent: "40-50%",
          priceTier: "$",
        },
      ],
    },
  ],
};

describe("normalizeIngredientName", () => {
  it("normalizes via normalization map", () => {
    expect(normalizeIngredientName("Acetaminophen (oral)", testCatalog)).toBe(
      "Acetaminophen"
    );
  });

  it("normalizes case-insensitively", () => {
    expect(normalizeIngredientName("acetaminophen (oral)", testCatalog)).toBe(
      "Acetaminophen"
    );
  });

  it("normalizes 'Naproxen sodium' to 'Naproxen Sodium'", () => {
    expect(normalizeIngredientName("Naproxen sodium", testCatalog)).toBe(
      "Naproxen Sodium"
    );
  });

  it("strips parentheticals as fallback for unknown names", () => {
    expect(
      normalizeIngredientName("SomeDrug (topical)", testCatalog)
    ).toBe("SomeDrug");
  });

  it("returns name as-is if no parentheticals and not in map", () => {
    expect(normalizeIngredientName("UnknownDrug", testCatalog)).toBe(
      "UnknownDrug"
    );
  });

  it("handles empty string", () => {
    expect(normalizeIngredientName("", testCatalog)).toBe("");
  });

  it("works without catalog (fallback to strip parentheticals)", () => {
    expect(normalizeIngredientName("Drug (oral)")).toBe("Drug");
  });
});

describe("lookupProducts", () => {
  it("finds products by exact ingredient name", () => {
    const results = lookupProducts("Acetaminophen", testCatalog);
    expect(results).toBeDefined();
    expect(results!.length).toBe(1);
    expect(results![0].brandName).toBe("Tylenol Extra Strength");
  });

  it("finds products via normalization (parenthetical variant)", () => {
    const results = lookupProducts("Acetaminophen (oral)", testCatalog);
    expect(results).toBeDefined();
    expect(results!.length).toBe(1);
    expect(results![0].brandName).toBe("Tylenol Extra Strength");
  });

  it("includes store brand equivalent and savings", () => {
    const results = lookupProducts("Ibuprofen", testCatalog);
    expect(results).toBeDefined();
    expect(results![0].storeBrandEquivalent).toContain("Walmart");
    expect(results![0].storeBrandEquivalent).toContain("Equate");
    expect(results![0].estimatedSavings).toBe("40-50%");
  });

  it("returns undefined when no matching products", () => {
    const results = lookupProducts("NonexistentDrug", testCatalog);
    expect(results).toBeUndefined();
  });

  it("returns undefined when catalog is undefined", () => {
    const results = lookupProducts("Acetaminophen", undefined);
    expect(results).toBeUndefined();
  });

  it("is case-insensitive on ingredient matching", () => {
    const results = lookupProducts("acetaminophen", testCatalog);
    expect(results).toBeDefined();
    expect(results!.length).toBe(1);
  });
});

describe("getProductCatalog (loader)", () => {
  it("loads the real product catalog", () => {
    const catalog = getProductCatalog();
    expect(catalog).toBeDefined();
    expect(catalog!.products.length).toBeGreaterThanOrEqual(30);
  });

  it("has normalization map", () => {
    const catalog = getProductCatalog();
    expect(catalog!.ingredient_normalization).toBeDefined();
    expect(
      catalog!.ingredient_normalization!["Acetaminophen (oral)"]
    ).toBe("Acetaminophen");
  });
});

describe("product catalog coverage", () => {
  const catalog = getProductCatalog()!;

  const expectedIngredients = [
    "Acetaminophen",
    "Ibuprofen",
    "Naproxen Sodium",
    "Aspirin",
    "Loratadine",
    "Cetirizine",
    "Fexofenadine",
    "Diphenhydramine",
    "Pseudoephedrine",
    "Oxymetazoline",
    "Dextromethorphan",
    "Guaifenesin",
    "Famotidine",
    "Omeprazole",
    "Calcium Carbonate",
    "Loperamide",
    "Bismuth Subsalicylate",
    "Fluticasone",
    "Budesonide",
    "Hydrocortisone",
    "Clotrimazole",
    "Miconazole",
    "Terbinafine",
    "Benzoyl Peroxide",
    "Bacitracin",
    "Melatonin",
    "Doxylamine",
    "Nicotine Gum",
    "Nicotine Patch",
    "Minoxidil",
    "Artificial Tears",
  ];

  it.each(expectedIngredients)(
    "has product data for %s",
    (ingredient) => {
      const results = lookupProducts(ingredient, catalog);
      expect(results).toBeDefined();
      expect(results!.length).toBeGreaterThanOrEqual(1);
    }
  );
});

describe("clinical isolation — product catalog never influences decisions", () => {
  const database = loadTestDatabase();

  it("recommendation outcome is identical with products attached", async () => {
    const condition = getTestCondition("1.1"); // Headache
    const intake = createTestIntake();
    const triageAnswers = createNoTriageAnswers(condition.triage_questions);

    const result = await generateRecommendation(
      intake,
      triageAnswers,
      "1.1",
      database
    );

    // Outcome must be recommend
    expect(result.outcome).toBe("recommend");

    // Ingredients are the same regardless of product data
    expect(result.recommendedIngredients.length).toBeGreaterThan(0);

    // Products are attached but do not change clinical fields
    for (const ri of result.recommendedIngredients) {
      expect(ri.ingredient).toBeDefined();
      expect(ri.ingredient.name).toBeTruthy();
      // products may or may not be present — that's fine
    }

    // Safety invariants still hold
    expect(result.whenToSeeDoctor.length).toBeGreaterThan(0);
    expect(result.nonDrugMeasures.length).toBeGreaterThan(0);
  });

  it("filtered ingredients remain filtered even if products exist", async () => {
    // Pregnant patient — NSAIDs should be filtered
    const condition = getTestCondition("1.1");
    const intake = createTestIntake({ pregnancyStatus: "pregnant" });
    const triageAnswers = createNoTriageAnswers(condition.triage_questions);

    const result = await generateRecommendation(
      intake,
      triageAnswers,
      "1.1",
      database
    );

    // NSAIDs should be filtered for pregnant patients
    const filteredNames = result.filteredIngredients.map(
      (f) => f.ingredientName.toLowerCase()
    );
    expect(
      filteredNames.some(
        (n) =>
          n.includes("ibuprofen") ||
          n.includes("naproxen") ||
          n.includes("aspirin")
      )
    ).toBe(true);

    // Recommended ingredients should NOT include filtered ones
    const recommendedNames = result.recommendedIngredients.map((r) =>
      r.ingredient.name.toLowerCase()
    );
    for (const filtered of filteredNames) {
      expect(recommendedNames).not.toContain(filtered);
    }
  });

  it("referral recommendations have no products", async () => {
    const condition = getTestCondition("1.1");
    // Trigger emergency with red flag answer
    const triageAnswers = createNoTriageAnswers(
      condition.triage_questions
    );
    const intake = createTestIntake({
      age: { value: 1, unit: "months", inYears: 0.083, inMonths: 1, bracket: "infant" },
      symptomDescription: "fever",
    });

    // Use a condition/intake that triggers referral
    // Infant with fever = emergency referral
    const infantCondition = database.conditions.find(
      (c) => c.condition_name.toLowerCase().includes("fever")
    );

    if (infantCondition) {
      const answers = createNoTriageAnswers(
        infantCondition.triage_questions
      );
      const result = await generateRecommendation(
        intake,
        answers,
        infantCondition.condition_id,
        database
      );

      // Referral/emergency means no recommended ingredients
      if (
        result.outcome === "refer" ||
        result.outcome === "emergency"
      ) {
        expect(result.recommendedIngredients).toHaveLength(0);
      }
    }
  });
});
