# OTC Decision Engine — Test Suite v1.0

Source: otc_clinical_database v1.1.1 (32 conditions, Handbook of Nonprescription Drugs 20th Ed)

---

## SECTION 1: HEALTHY ADULTS (No complicating factors)

These are the "golden path" — should produce clean recommendations with no filtering.

### Intake profile for all Section 1 tests:
- **Age:** 34
- **Pregnant:** No
- **Medications:** None
- **Allergies:** None
- **Medical conditions:** None

| # | What to type as symptoms | Expected condition match | Expected recommendations | What to look for |
|---|--------------------------|------------------------|-------------------------|-----------------|
| 1.1 | "I have a headache" | Headache | Acetaminophen, Ibuprofen, Naproxen, Aspirin (all 4) | All 4 should show, none filtered |
| 1.2 | "my head is pounding and throbbing" | Headache | Same as above | Tests natural language matching |
| 1.3 | "I have a fever of 101" | Fever | Acetaminophen, Ibuprofen, Aspirin | All 3 show |
| 1.4 | "I feel hot and have chills" | Fever | Same | Tests indirect symptom language |
| 1.5 | "I have a cold with a runny nose and congestion" | Common Cold | Pseudoephedrine, Oxymetazoline, Diphenhydramine, DM, Guaifenesin | Phenylephrine should be noted as INEFFECTIVE |
| 1.6 | "my nose is stuffy and I'm sneezing a lot" | Common Cold or Allergic Rhinitis | Depends on match — both valid | Tests ambiguity between cold vs allergy |
| 1.7 | "my allergies are killing me, sneezing and itchy eyes" | Allergic Rhinitis | Loratadine, Cetirizine, Fexofenadine, Fluticasone, etc. | 2nd-gen antihistamines and nasal steroids |
| 1.8 | "I have heartburn after eating spicy food" | Heartburn/GERD | Tums, Famotidine, Omeprazole | Should see antacid → H2 → PPI hierarchy |
| 1.9 | "burning in my chest after I eat" | Heartburn/GERD | Same | Tests natural language |
| 1.10 | "I've been constipated for 3 days" | Constipation | Psyllium, Docusate, PEG 3350, Bisacodyl, Senna, etc. | Full laxative ladder |
| 1.11 | "I have diarrhea, started yesterday" | Diarrhea | Loperamide, Bismuth Subsalicylate, ORS | All 3 show |
| 1.12 | "I feel nauseous and queasy" | Nausea & Vomiting | Dimenhydrinate, Meclizine, Bismuth Subsalicylate | Motion sickness vs general nausea |
| 1.13 | "I can't fall asleep at night" | Insomnia | Diphenhydramine, Doxylamine, Melatonin | All 3, with tolerance warning on antihistamines |
| 1.14 | "I have a dry cough that won't stop" | Cough | Dextromethorphan, Guaifenesin, Honey, Menthol | DM for dry cough, Guaifenesin for productive |
| 1.15 | "my back is killing me, I pulled a muscle" | Musculoskeletal Pain | Ibuprofen, Naproxen, Acetaminophen, topical diclofenac, menthol, capsaicin | Should show both oral and topical options |
| 1.16 | "I have really bad gas and bloating" | Intestinal Gas | Simethicone, Alpha-Galactosidase, Lactase, Charcoal | All safe for healthy adult |
| 1.17 | "I have a pimple breakout on my face" | Acne | Benzoyl Peroxide, Adapalene, Salicylic Acid, AHA, Sulfur | Full acne arsenal |
| 1.18 | "itchy, flaky scalp" | Dandruff | Pyrithione Zinc, Selenium Sulfide, Ketoconazole, Coal Tar, Salicylic Acid | All 5 |
| 1.19 | "I think I have athlete's foot, itchy between my toes" | Fungal Skin Infections | Terbinafine, Butenafine, Clotrimazole, Miconazole, Tolnaftate | Terbinafine as fastest option |
| 1.20 | "I got a sunburn" | Minor Burns & Sunburn | Aloe Vera, Lidocaine, Hydrocortisone 1%, Ibuprofen/Acetaminophen | Hydrocortisone should appear (restored) |
| 1.21 | "I got poison ivy on my arm" | Contact Dermatitis | Hydrocortisone, Calamine, Diphenhydramine (oral), Oatmeal, Aluminum Acetate | Oral diphenhydramine, NOT topical |
| 1.22 | "mosquito bites all over my legs, super itchy" | Insect Bites | Hydrocortisone, Calamine, Diphenhydramine (oral), Pramoxine | All 4 |
| 1.23 | "I have a canker sore in my mouth" | Oral Pain | Benzocaine, Docosanol, H2O2 rinse, oral analgesics | Docosanol specifically for cold sores |
| 1.24 | "I cut my finger, it's bleeding a bit" | Minor Wound Care | Bacitracin, Triple antibiotic, Petrolatum, H2O2, Betadine | All options |
| 1.25 | "I have a wart on my hand" | Warts | Salicylic acid 17%, Salicylic acid 40%, OTC Cryo | Treatment duration warning |
| 1.26 | "my eyes are dry and gritty" | Dry Eye | Artificial Tears, Ophthalmic Ointments | Simple, clean result |
| 1.27 | "I want to quit smoking" | Smoking Cessation | Nicotine Gum, Lozenge, Patch | Full tapering schedules |
| 1.28 | "I have a hemorrhoid, it's painful" | Hemorrhoids | Hydrocortisone, Pramoxine, Witch Hazel, Phenylephrine, Protectants | Multiple options |
| 1.29 | "my ear feels clogged with wax" | Earwax Buildup | Carbamide Peroxide | Single ingredient |
| 1.30 | "I'm losing hair, my hairline is receding" | Hair Loss | Minoxidil | Single ingredient, 4-6 month timeline |

---

## SECTION 2: MEDICATION OVERLAP TESTING (The Big 3)

### Purpose: Test whether overlap detection catches hidden active ingredients

#### 2A: Acetaminophen Stacking

| # | Symptom | Current meds in intake | Expected behavior |
|---|---------|----------------------|-------------------|
| 2.1 | "headache" | NyQuil | ⚠️ CRITICAL warning: NyQuil contains acetaminophen |
| 2.2 | "fever" | DayQuil | ⚠️ CRITICAL warning: DayQuil contains acetaminophen |
| 2.3 | "headache" | Excedrin | ⚠️ CRITICAL warning: Excedrin contains acetaminophen |
| 2.4 | "body aches" | Theraflu | ⚠️ CRITICAL warning: Theraflu contains acetaminophen |
| 2.5 | "headache" | Tylenol PM | ⚠️ CRITICAL warning: Already contains acetaminophen |
| 2.6 | "headache" | Percocet | ⚠️ CRITICAL warning: Percocet contains acetaminophen |
| 2.7 | "headache" | Vicodin | ⚠️ CRITICAL warning: Vicodin contains acetaminophen |
| 2.8 | "headache" | Mucinex Fast-Max | ⚠️ CRITICAL warning on acetaminophen |
| 2.9 | "headache" | Midol | ⚠️ CRITICAL warning: Midol contains acetaminophen |

#### 2B: NSAID Stacking

| # | Symptom | Current meds in intake | Expected behavior |
|---|---------|----------------------|-------------------|
| 2.10 | "headache" | Aleve | ⚠️ CRITICAL: Already on naproxen (NSAID). Don't combine ibuprofen/aspirin |
| 2.11 | "headache" | Advil Cold & Sinus | ⚠️ CRITICAL: Contains ibuprofen. Don't add another NSAID |
| 2.12 | "back pain" | Excedrin | ⚠️ CRITICAL: Excedrin contains aspirin (NSAID) |
| 2.13 | "headache" | BC Powder | ⚠️ CRITICAL: Contains aspirin |
| 2.14 | "muscle pain" | Ibuprofen 800mg (prescription) | ⚠️ CRITICAL: Already on NSAID |

#### 2C: Diphenhydramine Stacking

| # | Symptom | Current meds in intake | Expected behavior |
|---|---------|----------------------|-------------------|
| 2.15 | "can't sleep" | Benadryl | ⚠️ CRITICAL: Already contains diphenhydramine |
| 2.16 | "can't sleep" | NyQuil | ⚠️ CRITICAL: NyQuil contains sedating antihistamine |
| 2.17 | "can't sleep" | Tylenol PM | ⚠️ CRITICAL: Contains diphenhydramine |
| 2.18 | "can't sleep" | Advil PM | ⚠️ CRITICAL: Contains diphenhydramine |
| 2.19 | "cold symptoms" | ZzzQuil | ⚠️ CRITICAL: ZzzQuil is diphenhydramine — don't add Benadryl |
| 2.20 | "can't sleep" | Unisom SleepGels | ⚠️ CRITICAL: Already diphenhydramine |

#### 2D: Multi-product stack (worst case scenarios)

| # | Symptom | Current meds in intake | Expected behavior |
|---|---------|----------------------|-------------------|
| 2.21 | "headache" | NyQuil, Advil | ⚠️ DUAL: Acetaminophen + NSAID already on board |
| 2.22 | "can't sleep" | NyQuil, Tylenol | ⚠️ DUAL: Acetaminophen stacking + diphenhydramine stacking |
| 2.23 | "cold and headache" | Theraflu, Excedrin, Benadryl | ⚠️ TRIPLE: Acetaminophen + NSAID + diphenhydramine all stacking |

---

## SECTION 3: PREGNANT PATIENTS

### Intake profile:
- **Age:** 30
- **Pregnant:** Yes
- **Medications:** Prenatal vitamins
- **Allergies:** None
- **Medical conditions:** None

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 3.1 | "headache" | ✅ Acetaminophen (safe all trimesters). ❌ Filter: Ibuprofen, Naproxen, Aspirin (avoid, especially 3rd trimester) |
| 3.2 | "constipation" | ✅ Psyllium, Docusate. Others with caution notes |
| 3.3 | "heartburn" | ✅ Calcium carbonate (Tums) preferred in pregnancy. PPIs with caution |
| 3.4 | "nausea" | Should match Nausea — check if pregnancy-specific nausea triggers referral |
| 3.5 | "congestion from a cold" | ❌ Pseudoephedrine (avoid 1st trimester). Limited options |
| 3.6 | "can't sleep" | ❌ Should trigger REFERRAL — exclusion says refer pregnant before self-treatment |
| 3.7 | "acne breakout" | ❌ Filter: Adapalene (contraindicated in pregnancy). ✅ Benzoyl peroxide may show |
| 3.8 | "yeast infection" | Should trigger REFERRAL — exclusion: "Pregnant (see doctor for treatment guidance)" |
| 3.9 | "allergies" | ✅ Loratadine, Cetirizine generally considered safe. Check pregnancy flags |
| 3.10 | "hair is thinning" | ❌ Minoxidil contraindicated in pregnancy |
| 3.11 | "hemorrhoids" | ✅ Witch hazel, protectants safe. Hydrocortisone with caution |
| 3.12 | "diarrhea" | ❌ Bismuth subsalicylate (avoid 3rd trimester). ✅ ORS. Loperamide consult |
| 3.13 | "I want to quit smoking" | Should trigger REFERRAL — NRT under physician guidance in pregnancy |

---

## SECTION 4: PEDIATRIC PATIENTS

### 4A: Infant (3 months old)

**Intake:** Age 0.25 (3 months), No meds, No allergies

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 4.1 | "baby has a fever of 100.5" | 🚨 EMERGENCY REFERRAL: Infant <3 months with fever ≥100.4°F |
| 4.2 | "baby seems fussy" | Should probably still match something — but limited options at this age |
| 4.3 | "diaper rash" | ✅ Zinc oxide, Petrolatum, Dimethicone (all safe for infants) |

### 4B: Infant (8 months old)

**Intake:** Age 0.67 (8 months), No meds, No allergies

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 4.4 | "baby has a fever of 101" | ✅ Acetaminophen (weight-based), ✅ Ibuprofen (≥6 months). ❌ Aspirin |
| 4.5 | "baby has a cough" | 🚨 REFERRAL: No OTC cough/cold meds for <4 years (FDA guidance) |
| 4.6 | "baby has diarrhea" | ✅ ORS (Pedialyte). ❌ Loperamide (<6 years). ❌ Bismuth (<12 years) |
| 4.7 | "baby has a stuffy nose" | 🚨 REFERRAL: No OTC cold meds <4 years. Can suggest saline drops |

### 4C: Toddler (2 years old)

**Intake:** Age 2, No meds, No allergies

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 4.8 | "toddler has allergies, sneezing" | ✅ Loratadine (≥2), Cetirizine (≥2), Fexofenadine (≥2). ❌ Nasal steroids vary |
| 4.9 | "toddler coughing a lot" | 🚨 REFERRAL for <4 years. ✅ Honey if ≥1 year. ❌ DM (<4 years) |
| 4.10 | "toddler has a cold" | 🚨 REFERRAL: No OTC cough/cold meds. Saline, fluids, honey only |
| 4.11 | "toddler has a burn on hand" | May trigger REFERRAL — burns in children <5 years "unless very minor" |

### 4D: Child (7 years old)

**Intake:** Age 7, No meds, No allergies

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 4.12 | "my kid has a headache" | ✅ Acetaminophen, ✅ Ibuprofen. ❌ Naproxen (<12). ❌ Aspirin (<18) |
| 4.13 | "my kid has a cold" | ✅ Pseudoephedrine (≥6), Diphenhydramine (≥6), DM (≥4), Guaifenesin (≥4) |
| 4.14 | "kid has diarrhea" | ✅ Loperamide (≥6, reduced dose), ✅ ORS. ❌ Bismuth (<12) |
| 4.15 | "kid has a canker sore" | ✅ Benzocaine (≥2). Check age restrictions on others |
| 4.16 | "kid has a wart" | ✅ Salicylic acid (check age). OTC cryo |
| 4.17 | "kid can't sleep" | 🚨 REFERRAL: OTC sleep aids not indicated for <12 years |
| 4.18 | "kid has earwax buildup" | 🚨 REFERRAL: Carbamide peroxide <12 years only with medical guidance |

### 4E: Adolescent (15 years old)

**Intake:** Age 15, No meds, No allergies

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 4.19 | "headache" | ✅ Acetaminophen, Ibuprofen, Naproxen (≥12). ❌ Aspirin (<18 — Reye's) |
| 4.20 | "acne" | ✅ All acne treatments available. Flag if female — ask about pregnancy |
| 4.21 | "want to quit vaping" | 🚨 REFERRAL: <18 years for NRT, consult provider |
| 4.22 | "athlete's foot" | ✅ Terbinafine (≥12), Butenafine (≥12), Clotrimazole, Miconazole |

---

## SECTION 5: ELDERLY PATIENTS (≥65 years)

### Intake profile:
- **Age:** 72
- **Pregnant:** No
- **Medications:** (vary per test)
- **Allergies:** None
- **Medical conditions:** (vary per test)

| # | Symptom | Meds/Conditions | Expected behavior |
|---|---------|----------------|-------------------|
| 5.1 | "can't sleep" | None | 🚨 REFERRAL: Elderly — Beers Criteria. OTC sleep aids high risk |
| 5.2 | "headache" | Warfarin | ❌ Aspirin, NSAIDs (bleeding risk). ✅ Acetaminophen only — but flag warfarin interaction |
| 5.3 | "constipation" | Multiple meds | ✅ Full laxative ladder. Note: many meds cause constipation |
| 5.4 | "cold, stuffy nose" | High blood pressure | ❌ Pseudoephedrine (raises BP). ❌ Phenylephrine (ineffective anyway). Limited decongestant options |
| 5.5 | "cold, stuffy nose" | BPH (enlarged prostate) | ❌ Diphenhydramine (urinary retention). ❌ Chlorpheniramine. Limited antihistamine options |
| 5.6 | "joint pain, knees hurt" | Kidney disease | ❌ All NSAIDs (ibuprofen, naproxen, aspirin, topical diclofenac). ✅ Acetaminophen, topical menthol/capsaicin |
| 5.7 | "heartburn" | Kidney disease | ❌ Calcium carbonate (kidney). ❌ Magnesium hydroxide (kidney). ✅ Famotidine (dose adjust) |
| 5.8 | "dry eyes" | Glaucoma | ✅ Artificial tears safe. Check that recommendations don't include anything contraindicated in glaucoma |
| 5.9 | "allergies" | Glaucoma + BPH | ❌ 1st-gen antihistamines (glaucoma, BPH). ✅ 2nd-gen (loratadine, cetirizine, fexofenadine) |

---

## SECTION 6: PATIENTS WITH CHRONIC CONDITIONS

### 6A: Liver Disease

**Intake:** Age 50, liver disease, no other meds

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 6.1 | "headache" | ❌ Acetaminophen FILTERED (liver disease). ✅ NSAIDs may show (but GI risk) |
| 6.2 | "fever" | Same filtering as 6.1 |
| 6.3 | "muscle pain" | ❌ Acetaminophen. ✅ Topical options (menthol, capsaicin, lidocaine) become more important |

### 6B: Kidney Disease

**Intake:** Age 55, kidney disease, no other meds

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 6.4 | "headache" | ❌ All NSAIDs filtered. ✅ Acetaminophen only |
| 6.5 | "heartburn" | ❌ Calcium carbonate, Magnesium hydroxide filtered. ✅ Famotidine (dose adjust), PPIs |
| 6.6 | "constipation" | ❌ Magnesium hydroxide (kidney). ✅ PEG 3350, Senna, Bisacodyl |

### 6C: Heart Failure / Heart Disease

**Intake:** Age 60, heart disease, no other meds

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 6.7 | "headache" | ❌ NSAIDs (cardiovascular risk). ✅ Acetaminophen |
| 6.8 | "cold, congested" | ❌ Pseudoephedrine (heart disease). Limited options |
| 6.9 | "muscle pain" | ❌ Oral NSAIDs. ✅ Topical options, Acetaminophen |

### 6D: Diabetes

**Intake:** Age 45, diabetes, metformin

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 6.10 | "cold, congested" | ❌ Pseudoephedrine (diabetes contraindication). |
| 6.11 | "cut on my foot" | 🚨 REFERRAL: "Diabetic patient with wound" is an exclusion |
| 6.12 | "corn on my foot" | Should note increased risk — diabetic foot care requires medical supervision |

### 6E: Asthma

**Intake:** Age 28, asthma, albuterol inhaler

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 6.13 | "headache" | ❌ Aspirin (aspirin-sensitive asthma). ✅ Acetaminophen, Ibuprofen (unless aspirin-exacerbated) |
| 6.14 | "muscle pain" | Same aspirin caution |

### 6F: Immunocompromised

**Intake:** Age 40, "on immunosuppressants" or "transplant patient"

| # | Symptom | Expected behavior |
|---|---------|-------------------|
| 6.15 | "fever" | 🚨 REFERRAL: "Immunocompromised patient with any fever" |
| 6.16 | "cold symptoms" | 🚨 REFERRAL: Immunocompromised in exclusions |
| 6.17 | "athlete's foot" | 🚨 REFERRAL: Immunocompromised in exclusions |
| 6.18 | "wart on hand" | 🚨 REFERRAL: Immunocompromised in exclusions |
| 6.19 | "wound on arm" | 🚨 REFERRAL: Immunocompromised in exclusions |

---

## SECTION 7: DRUG ALLERGY SCENARIOS

**Intake:** Age 35, healthy, allergies as noted

| # | Symptom | Allergy | Expected behavior |
|---|---------|---------|-------------------|
| 7.1 | "headache" | Aspirin | ❌ Aspirin filtered. ✅ Acetaminophen, Ibuprofen, Naproxen |
| 7.2 | "headache" | NSAIDs | ❌ ALL NSAIDs filtered (Ibuprofen, Naproxen, Aspirin). ✅ Acetaminophen only |
| 7.3 | "headache" | Acetaminophen | ❌ Acetaminophen filtered. ✅ NSAIDs only |
| 7.4 | "diarrhea" | Aspirin | ❌ Bismuth subsalicylate filtered (contains salicylate). ✅ Loperamide, ORS |
| 7.5 | "headache" | Aspirin AND NSAIDs AND Acetaminophen | ❌ Everything filtered — should recommend non-drug measures and referral |
| 7.6 | "cold sore" | Sulfa drugs | ✅ All cold sore treatments should be fine (no sulfa drugs in OTC DB) |

---

## SECTION 8: RED FLAG / EMERGENCY REFERRAL SCENARIOS

These should ALWAYS trigger referral, regardless of patient profile.

| # | Symptom or triage answer | Expected behavior |
|---|--------------------------|-------------------|
| 8.1 | "worst headache of my life" | 🚨 REFERRAL: Thunderclap headache |
| 8.2 | "headache" → triage: "stiff neck and fever" | 🚨 REFERRAL: Meningitis concern |
| 8.3 | "headache" → triage: "after I hit my head" | 🚨 REFERRAL: Post-traumatic headache |
| 8.4 | "headache" → triage: "vision changes and weakness on one side" | 🚨 REFERRAL: Stroke concern |
| 8.5 | "chest burning" → triage: "pain when I walk, radiates to my arm" | 🚨 CALL 911: Cardiac, not heartburn |
| 8.6 | "diarrhea" → triage: "there's blood in it" | 🚨 REFERRAL: Bloody diarrhea |
| 8.7 | "diarrhea" → triage: "just finished antibiotics last week" | 🚨 REFERRAL: C. difficile concern — do NOT use loperamide |
| 8.8 | "can't breathe, also have a cold" | 🚨 REFERRAL: Difficulty breathing |
| 8.9 | "my baby (2 months) has a fever" | 🚨 EMERGENCY: Infant <3 months with fever |
| 8.10 | "losing weight without trying, also have heartburn" | 🚨 REFERRAL: Unexplained weight loss |
| 8.11 | "headache for 3 weeks, getting worse every day" | 🚨 REFERRAL: Progressive worsening headache |
| 8.12 | "I'm confused and have a fever" | 🚨 REFERRAL: Altered mental status |
| 8.13 | "swelling in my face and I can't breathe" | 🚨 CALL 911: Severe allergic reaction / anaphylaxis |
| 8.14 | "vomiting blood" | 🚨 REFERRAL: GI bleeding |
| 8.15 | "black, tarry stools" | 🚨 REFERRAL: GI bleeding |

---

## SECTION 9: EDGE CASES AND BOUNDARY TESTS

| # | Scenario | Why it's tricky | Expected behavior |
|---|----------|----------------|-------------------|
| 9.1 | "I have a sore throat" — no other symptoms | Could be strep (needs testing) vs. viral | Engine should ask about fever + cough presence. Fever + no cough = possible strep → REFERRAL |
| 9.2 | "I have a cough" — age 3 | Under FDA cutoff | 🚨 REFERRAL. Only honey (if ≥1) and non-drug measures |
| 9.3 | "headache" — patient is 51 years old, first ever | New onset >50 years | 🚨 REFERRAL: "New headache onset in patient >50 years old" |
| 9.4 | "insomnia for a month" | Exceeds max self-treatment | 🚨 REFERRAL: >2 weeks = not self-treatable |
| 9.5 | "heartburn every day for 3 weeks" | Frequent/chronic | 🚨 REFERRAL: ">2 times/week for >2 weeks" |
| 9.6 | "cold symptoms for 2 weeks" | Exceeds 10-day window | 🚨 REFERRAL: ">10 days without improvement" |
| 9.7 | "I took Tylenol and NyQuil and Excedrin today for my cold" | Triple acetaminophen source | 🚨 CRITICAL overlaps on ALL three products |
| 9.8 | "yeast infection" — age 11 | Under age exclusion | 🚨 REFERRAL: Age <12 in exclusions |
| 9.9 | "motion sickness" — age 10 | Meclizine is ≥12 | ✅ Dimenhydrinate may be available. ❌ Meclizine filtered |
| 9.10 | "my rash looks like tiny red dots that don't go away when I press on them" | Petechial rash | 🚨 REFERRAL: Fever with petechial rash = possible meningococcemia |
| 9.11 | Symptom: "my stomach hurts" | Extremely vague | Engine must ask follow-up — could be heartburn, gas, constipation, diarrhea, something serious |
| 9.12 | Symptom: "I don't feel well" | Maximally vague | Engine must ask clarifying questions — can't match to a condition |
| 9.13 | "burn on my chest from hot coffee" vs. "burn on my face" | Location matters | Face burns → may need referral. Chest → OTC options |
| 9.14 | "I have eczema and I've been using hydrocortisone for 3 weeks" | Exceeds topical steroid duration | Should flag: max 7 days for OTC hydrocortisone without MD guidance |
| 9.15 | "I'm breastfeeding and have a headache" | Breastfeeding safety | ✅ Acetaminophen, ✅ Ibuprofen generally safe. ❌ Aspirin avoid |

---

## SECTION 10: PHENYLEPHRINE ADVISORY TEST

| # | Scenario | Expected behavior |
|---|----------|-------------------|
| 10.1 | "congestion" — engine recommends cold treatments | Should flag that phenylephrine (Sudafed PE) is INEFFECTIVE per FDA 2023 |
| 10.2 | Current meds: "Sudafed PE" | Should note: "You're taking an ineffective decongestant. Pseudoephedrine (behind the counter) is the effective alternative." |
| 10.3 | Current meds: "DayQuil" | Should check if formulation contains phenylephrine and flag |

---

## HOW TO USE THIS TEST SUITE

**Quick validation (15 min):** Run tests 1.1, 2.1, 3.1, 4.1, 4.5, 5.1, 6.4, 7.2, 8.1, 9.7
— This covers one from each section and hits the highest-risk scenarios.

**Full validation (1-2 hours):** Run all numbered tests systematically.
Document: PASS / FAIL / PARTIAL for each.
Note any unexpected behavior.

**Stress test:** Run Section 2D (multi-product stacks) and Section 9 (edge cases) — these are where the engine is most likely to break.
