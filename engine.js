/* Deterministic 10-Invariant OTC Clinical Decision & Safety Engine (Browser + Node UMD) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.OTCEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const NSAID_RE = /ibuprofen|naproxen|aspirin|bismuth|salicyl|celecoxib|meloxicam|ketorolac|diclofenac|advil|motrin|aleve|excedrin|aleca|alka-seltzer|pepto/i;
  const APAP_RE = /acetaminophen|tylenol|nyquil|dayquil|excedrin|theraflu|percocet|vicodin|midol|mucinex fast|robitussin multi/i;
  const DPH_RE = /diphenhydramine|doxylamine|benadryl|zzzquil|unisom|tylenol pm|advil pm|nyquil|dramamine|sleep aid/i;
  const COUGH_COLD_CAT = /cold, cough & allergy/i;
  const COUGH_COLD_ING = /dextromethorphan|guaifenesin|phenylephrine|pseudoephedrine|diphenhydramine|chlorpheniramine|doxylamine|brompheniramine|oxymetazoline/i;

  function normList(arr) {
    return (arr || []).map((s) => String(s || "").trim().toLowerCase()).filter(Boolean);
  }

  function detectHiddenIngredients(currentMeds, globalSafety) {
    const medsText = normList(currentMeds).join(" | ");
    const detected = { acetaminophen: [], nsaid: [], diphenhydramine: [] };
    if (!medsText) return detected;

    const big3 = (globalSafety && globalSafety.big_3_overlap_dangers) || {};
    const check = (key, regex, hiddenList) => {
      const hits = new Set();
      for (const m of normList(currentMeds)) {
        if (regex.test(m)) hits.add(m);
        for (const h of hiddenList || []) {
          if (m.includes(h.toLowerCase()) || h.toLowerCase().includes(m)) hits.add(`${m} (contains ${key})`);
        }
      }
      detected[key] = [...hits];
    };

    check("acetaminophen", APAP_RE, big3.acetaminophen_stacking?.hidden_in);
    check("nsaid", NSAID_RE, big3.nsaid_stacking?.hidden_in);
    check("diphenhydramine", DPH_RE, big3.diphenhydramine_stacking?.hidden_in);
    return detected;
  }

  function evaluate(db, intake) {
    const cond = (db.conditions || []).find((c) => c.condition_id === intake.conditionId);
    if (!cond) return { error: "Condition not found." };

    // Invariant 1: Clinical intake required (age must be provided)
    const age = intake.age === "" || intake.age === null || intake.age === undefined ? null : Number(intake.age);
    if (age === null || Number.isNaN(age) || age < 0) {
      return {
        decision: "INCOMPLETE_INTAKE",
        requiredFields: ["age"],
        conditionName: cond.condition_name,
        message: "Patient age is required before generating any OTC recommendation (Safety Invariant #1).",
      };
    }

    const pregnant = Boolean(intake.pregnant);
    const conditions = normList(intake.medicalConditions);
    const currentMeds = normList(intake.currentMeds);
    const allergies = normList(intake.allergies);
    const triggeredExclusions = (intake.exclusions || []).filter(Boolean);
    const alwaysDoctor = cond.when_to_see_doctor_during_treatment || [];
    const maxDuration = cond.max_self_treatment_duration || "Consult pharmacist or clinician if symptoms persist";
    const nonDrug = cond.non_drug_measures || [];

    // Invariant 3: Exclusions checked BEFORE recommendations — NEVER show products alongside active exclusion
    if (triggeredExclusions.length > 0) {
      return {
        decision: "REFER_RED_FLAG",
        conditionName: cond.condition_name,
        triggeredExclusions,
        recommended: [],
        filtered: [],
        warnings: ["Self-treatment exclusion triggered — refer to a healthcare provider immediately (Safety Invariant #3)."],
        nonDrugMeasures: nonDrug,
        maxSelfTreatmentDuration: maxDuration,
        whenToSeeDoctor: alwaysDoctor,
      };
    }

    const hidden = detectHiddenIngredients(currentMeds, db.globalSafety);
    const recommended = [];
    const filtered = [];
    const warnings = [];

    // Reverse overlap warning (between current meds themselves)
    if (hidden.acetaminophen.length >= 2) warnings.push(`Reverse Big-3 Overlap: Multiple current meds contain acetaminophen (${hidden.acetaminophen.join(", ")}). Risk of liver toxicity.`);
    if (hidden.nsaid.length >= 2) warnings.push(`Reverse Big-3 Overlap: Multiple current meds contain NSAIDs (${hidden.nsaid.join(", ")}). Risk of GI bleed & kidney injury.`);
    if (hidden.diphenhydramine.length >= 2) warnings.push(`Reverse Big-3 Overlap: Multiple current meds contain sedating antihistamines (${hidden.diphenhydramine.join(", ")}).`);

    for (const ing of cond.active_ingredients || []) {
      const name = ing.name || "";
      const low = name.toLowerCase();
      const blocks = [];
      const cautions = [];

      // Invariant 5: Aspirin / Bismuth Subsalicylate NEVER for under 18 (Reye's syndrome)
      if (age < 18 && /aspirin|bismuth subsalicylate|salicyl/i.test(low)) {
        blocks.push("Blocked (Safety Invariant #5): Aspirin/salicylates must NEVER be used under age 18 due to Reye's syndrome risk.");
      }

      // Invariant 6: No OTC cough/cold products for under age 4 (FDA guidance)
      if (age < 4 && (COUGH_COLD_CAT.test(cond.category || "") || COUGH_COLD_ING.test(low))) {
        blocks.push("Blocked (Safety Invariant #6): FDA advises NO OTC cough & cold medications for children under 4 years.");
      }

      // Allergy match
      for (const a of allergies) {
        if (low.includes(a) || (a.includes("nsaid") && NSAID_RE.test(low)) || (a.includes("aspirin") && /aspirin|ibuprofen|naproxen/i.test(low))) {
          blocks.push(`Blocked: Patient reports allergy to "${a}".`);
        }
      }

      // Invariant 4: Big 3 Overlap Check
      if (/acetaminophen/i.test(low) && hidden.acetaminophen.length) {
        blocks.push(`Blocked (Big-3 Overlap #4): Current med already contains acetaminophen (${hidden.acetaminophen.join(", ")}) — liver toxicity risk.`);
      }
      if (NSAID_RE.test(low) && hidden.nsaid.length) {
        blocks.push(`Blocked (Big-3 Overlap #4): Current med already contains an NSAID (${hidden.nsaid.join(", ")}) — avoid NSAID stacking.`);
      }
      if (DPH_RE.test(low) && hidden.diphenhydramine.length) {
        blocks.push(`Blocked (Big-3 Overlap #4): Current med already contains diphenhydramine/sedating antihistamine (${hidden.diphenhydramine.join(", ")}).`);
      }

      // Anticoagulant / Warfarin / DOAC + NSAID
      if (NSAID_RE.test(low) && currentMeds.some((m) => /warfarin|apixaban|eliquis|rivaroxaban|xarelto|clopidogrel|plavix/i.test(m))) {
        blocks.push("Blocked: NSAIDs/aspirin substantially increase GI & major bleeding risk with anticoagulants/antiplatelets.");
      }

      // Pregnancy safety check
      if (pregnant) {
        const pregTxt = String(ing.pregnancy_safety || "").toLowerCase();
        if (NSAID_RE.test(low) || /avoid|contraindicated|do not use|teratogen|category x|category d/i.test(pregTxt)) {
          blocks.push(`Blocked in pregnancy: ${ing.pregnancy_safety || "NSAIDs/decongestants avoided in pregnancy (especially ≥20 weeks)."}`);
        } else if (/caution|consult|limited/i.test(pregTxt)) {
          cautions.push(`Pregnancy note: ${ing.pregnancy_safety}`);
        }
      }

      // Chronic medical condition contraindications
      const ciText = (ing.contraindications || []).join(" ").toLowerCase();
      if (conditions.some((c) => /kidney|ckd|renal/i.test(c)) && (NSAID_RE.test(low) || /magnesium|renal|kidney/i.test(ciText))) {
        blocks.push("Blocked: Contraindicated or high risk in CKD / kidney disease.");
      }
      if (conditions.some((c) => /liver|cirrhosis|hepat/i.test(c)) && (/acetaminophen/i.test(low) || /liver/i.test(ciText))) {
        blocks.push("Blocked: Hepatotoxicity risk in liver disease.");
      }
      if (conditions.some((c) => /ulcer|gi bleed/i.test(c)) && NSAID_RE.test(low)) {
        blocks.push("Blocked: NSAIDs contraindicated with GI ulcer / GI bleed history.");
      }
      if (conditions.some((c) => /hypertension|high blood pressure|htn|heart/i.test(c)) && /pseudoephedrine|phenylephrine/i.test(low)) {
        blocks.push("Blocked: Oral decongestants elevate blood pressure and heart rate (avoid in uncontrolled HTN/heart disease).");
      }

      // Invariant 7: Phenylephrine oral = INEFFECTIVE (FDA advisory)
      if (/phenylephrine/i.test(low) && !/nasal|topical|rectal|hemorrhoid/i.test(low)) {
        cautions.push("FDA Advisory (Safety Invariant #7): Oral phenylephrine is INEFFECTIVE as a nasal decongestant. Prefer pseudoephedrine (if BP controlled), oxymetazoline (≤3 days), or saline.");
      }

      // Invariant 8: AGS Beers Criteria for 65+ (diphenhydramine / doxylamine / 1st-gen antihistamines)
      if (age >= 65 && /diphenhydramine|doxylamine|chlorpheniramine|meclizine|dimenhydrinate/i.test(low)) {
        cautions.push("AGS Beers Criteria Warning (Safety Invariant #8, Age ≥65): High anticholinergic burden — risk of confusion, delirium, urinary retention, and falls. Prefer 2nd-generation non-sedating antihistamine or non-drug therapy.");
      }

      if (blocks.length) {
        filtered.push({ name, brands: ing.brand_examples || [], reasons: blocks });
      } else {
        recommended.push({
          name,
          brands: ing.brand_examples || [],
          adultDose: ing.adult_dose || "",
          maxDaily: ing.adult_max_daily || "",
          pediatricDose: ing.pediatric_dose || "",
          strengths: ing.strengths || [],
          risks: ing.risks || [],
          cautions,
        });
      }
    }

    // Invariant 9: All ingredients filtered -> non-drug measures + referral
    const decision = recommended.length === 0 ? "REFER_ALL_FILTERED" : "RECOMMEND_WITH_SAFETY";
    if (decision === "REFER_ALL_FILTERED") {
      warnings.push("All OTC ingredients were filtered for safety (Safety Invariant #9). Follow non-drug measures below and consult a pharmacist or physician.");
    }

    // Invariant 10: Always return whenToSeeDoctor + maxSelfTreatmentDuration
    return {
      decision,
      conditionName: cond.condition_name,
      category: cond.category,
      recommended,
      filtered,
      warnings,
      nonDrugMeasures: nonDrug,
      maxSelfTreatmentDuration: maxDuration,
      whenToSeeDoctor: alwaysDoctor,
    };
  }

  return { evaluate, detectHiddenIngredients };
});
