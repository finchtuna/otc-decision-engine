/**
 * Database Loader
 *
 * Loads and provides access to the OTC Clinical Database.
 * Single source of truth for all clinical data.
 */

import type {
  OTCDatabase,
  Condition,
  GlobalSafetyRules,
} from "../types/database.js";

// Use createRequire for JSON import since module is ES2022
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const databaseJson = require("./otc_clinical_database.json");

const database = databaseJson as OTCDatabase;

// Validate version on load
if (!database._metadata.version.startsWith("1.1.1")) {
  throw new Error(
    `Unexpected database version: ${database._metadata.version}. Expected 1.1.1.x`
  );
}

/** Get the full database object */
export function getDatabase(): OTCDatabase {
  return database;
}

/** Get all conditions */
export function getConditions(): Condition[] {
  return database.conditions;
}

/** Get a condition by ID, or undefined if not found */
export function getConditionById(id: string): Condition | undefined {
  return database.conditions.find((c) => c.condition_id === id);
}

/** Get global safety rules */
export function getGlobalSafetyRules(): GlobalSafetyRules {
  return database.global_safety_rules;
}
