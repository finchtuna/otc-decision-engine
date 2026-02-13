/**
 * Unit tests for safety rules
 */

import { describe, it, expect } from "vitest";
import {
  checkPhenylephrine,
  checkReyesSyndrome,
  checkFDACoughColdBan,
  checkBeersCriteria,
} from "../../src/engine/safety";

describe("checkPhenylephrine", () => {
  it.todo("flags oral phenylephrine products as ineffective");
  it.todo("does not flag non-phenylephrine ingredients");
});

describe("checkReyesSyndrome", () => {
  it.todo("flags aspirin for patient under 18");
  it.todo("does not flag aspirin for patient 18+");
  it.todo("does not flag non-aspirin ingredients for any age");
});

describe("checkFDACoughColdBan", () => {
  it.todo("flags cough/cold ingredients for patient under 4");
  it.todo("does not flag for patient 4+");
});

describe("checkBeersCriteria", () => {
  it.todo("flags diphenhydramine for patient 65+");
  it.todo("flags doxylamine for patient 65+");
  it.todo("does not flag for patient under 65");
  it.todo("does not flag 2nd-gen antihistamines for any age");
});
