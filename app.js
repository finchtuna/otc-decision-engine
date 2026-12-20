(function () {
  "use strict";

  const DB = window.OTC_DATA;
  const { evaluate } = window.OTCEngine;

  const PRESETS = [
    { id: "nyquil", label: "NyQuil + Headache (Big-3 Overlap)", cond: "1.1", age: 32, meds: "NyQuil", allergies: "", preg: false, conds: [], excl: [] },
    { id: "teen", label: "14 y/o Fever (Aspirin / Reye's Block)", cond: "1.2", age: 14, meds: "", allergies: "", preg: false, conds: [], excl: [] },
    { id: "toddler", label: "3 y/o Cold (FDA <4 Block)", cond: "2.1", age: 3, meds: "", allergies: "", preg: false, conds: [], excl: [] },
    { id: "elderly", label: "72 y/o Insomnia (Beers Warning)", cond: "5.1", age: 72, meds: "", allergies: "", preg: false, conds: [], excl: [] },
    { id: "preg", label: "Pregnant + Headache (NSAIDs Blocked)", cond: "1.1", age: 29, meds: "", allergies: "", preg: true, conds: [], excl: [] },
    { id: "redflag", label: "Thunderclap Headache (Red-Flag Refer)", cond: "1.1", age: 45, meds: "", allergies: "", preg: false, conds: [], excl: ["Sudden onset thunderclap headache"] },
  ];

  let activePreset = "nyquil";

  const $ = (id) => document.getElementById(id);
  const elCond = $("condSelect");
  const elAge = $("ageInput");
  const elMeds = $("medsInput");
  const elAllergy = $("allergyInput");
  const elPreg = $("pregChk");
  const elExclList = $("exclList");
  const elExclDetails = $("exclDetails");
  const elPresets = $("presetPills");
  const elOut = $("outputRoot");

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function renderExclusions(selected = []) {
    const cond = DB.conditions.find((c) => c.condition_id === elCond.value);
    const list = cond?.exclusions_for_self_treatment || [];
    elExclList.innerHTML = list
      .map(
        (ex) =>
          `<label class="chk"><input type="checkbox" class="excl-chk" value="${esc(ex)}" ${selected.includes(ex) ? "checked" : ""} /> ${esc(ex)}</label>`
      )
      .join("");
    elExclDetails.open = selected.length > 0;
    elExclList.querySelectorAll(".excl-chk").forEach((c) => c.addEventListener("change", run));
  }

  function applyPreset(p) {
    activePreset = p.id;
    elCond.value = p.cond;
    elAge.value = p.age;
    elMeds.value = p.meds;
    elAllergy.value = p.allergies;
    elPreg.checked = p.preg;
    document.querySelectorAll(".cond-chk").forEach((c) => (c.checked = p.conds.includes(c.value)));
    renderExclusions(p.excl);
    renderPresets();
    run();
  }

  function renderPresets() {
    elPresets.innerHTML = PRESETS.map(
      (p) => `<button type="button" class="pill ${activePreset === p.id ? "active" : ""}" data-pid="${p.id}">${esc(p.label)}</button>`
    ).join("");
    elPresets.querySelectorAll(".pill").forEach((b) =>
      b.addEventListener("click", () => applyPreset(PRESETS.find((x) => x.id === b.dataset.pid)))
    );
  }

  function run() {
    const intake = {
      conditionId: elCond.value,
      age: elAge.value,
      pregnant: elPreg.checked,
      currentMeds: elMeds.value.split(",").map((s) => s.trim()).filter(Boolean),
      allergies: elAllergy.value.split(",").map((s) => s.trim()).filter(Boolean),
      medicalConditions: [...document.querySelectorAll(".cond-chk:checked")].map((c) => c.value),
      exclusions: [...document.querySelectorAll(".excl-chk:checked")].map((c) => c.value),
    };
    const r = evaluate(DB, intake);

    if (r.decision === "INCOMPLETE_INTAKE") {
      elOut.innerHTML = `<div class="banner banner-amber"><div class="banner-title">Clinical Intake Incomplete</div><div class="banner-sub">${esc(r.message)}</div></div>`;
      return;
    }

    const banner =
      r.decision === "REFER_RED_FLAG"
        ? `<div class="banner banner-red"><div class="banner-title">REFER TO HEALTHCARE PROVIDER — DO NOT SELF-TREAT</div><div class="banner-sub">Triggered red-flag exclusion(s): <strong>${esc(r.triggeredExclusions.join("; "))}</strong>. Per Safety Invariant #3, OTC products are suppressed.</div></div>`
        : r.decision === "REFER_ALL_FILTERED"
        ? `<div class="banner banner-amber"><div class="banner-title">ALL OTC OPTIONS FILTERED FOR SAFETY — NON-DRUG MEASURES + REFERRAL</div><div class="banner-sub">Every candidate ingredient for <strong>${esc(r.conditionName)}</strong> triggered a clinical safety block below (Safety Invariant #9).</div></div>`
        : `<div class="banner banner-green"><div class="banner-title">${r.recommended.length} Safe OTC Option${r.recommended.length > 1 ? "s" : ""} for ${esc(r.conditionName)}${r.filtered.length ? ` (${r.filtered.length} filtered out for safety)` : ""}</div><div class="banner-sub">Max self-treatment duration: <strong>${esc(r.maxSelfTreatmentDuration)}</strong></div></div>`;

    const warnHtml = (r.warnings || [])
      .map((w) => `<div class="caution" style="margin-bottom:10px;"><strong>Safety Alert:</strong> ${esc(w)}</div>`)
      .join("");

    const recHtml = r.recommended.length
      ? `<section class="sec"><h2 class="sec-title">Recommended OTC Ingredients (${r.recommended.length})</h2><div class="card-list">${r.recommended
          .map(
            (ing) => `
          <div class="ing-row">
            <div class="ing-head">
              <span class="ing-name">${esc(ing.name)}</span>
              <span class="ing-brands">${esc(ing.brands.join(", "))}</span>
            </div>
            <div class="ing-dose">
              ${ing.adultDose ? `<strong>Adult:</strong> ${esc(ing.adultDose)}` : ""}
              ${ing.maxDaily ? ` · <strong>Max/day:</strong> ${esc(ing.maxDaily)}` : ""}
              ${ing.pediatricDose ? `<br/><strong>Pediatric:</strong> ${esc(ing.pediatricDose)}` : ""}
            </div>
            ${ing.cautions.map((c) => `<div class="caution">${esc(c)}</div>`).join("")}
          </div>`
          )
          .join("")}</div></section>`
      : "";

    const filtHtml = r.filtered.length
      ? `<section class="sec"><h2 class="sec-title">Filtered / Blocked Ingredients (${r.filtered.length})</h2><div class="card-list">${r.filtered
          .map(
            (f) => `
          <div class="ing-row">
            <div class="ing-head"><span class="ing-name">${esc(f.name)}</span><span class="ing-brands">${esc(f.brands.join(", "))}</span></div>
            ${f.reasons.map((rs) => `<div class="block-reason">✗ ${esc(rs)}</div>`).join("")}
          </div>`
          )
          .join("")}</div></section>`
      : "";

    const alwaysHtml = `
      <section class="two-col">
        <div class="info-card">
          <div class="sec-title" style="margin-bottom:0;">Non-Drug Measures</div>
          <ul>${(r.nonDrugMeasures || []).map((x) => `<li>${esc(x)}</li>`).join("") || "<li>Rest, hydration, and supportive care.</li>"}</ul>
        </div>
        <div class="info-card">
          <div class="sec-title" style="margin-bottom:0;">When to See a Doctor (Always Shown · Invariant #10)</div>
          <div style="font-size:12.5px;margin-top:4px;color:var(--ink);"><strong>Max duration:</strong> ${esc(r.maxSelfTreatmentDuration)}</div>
          <ul>${(r.whenToSeeDoctor || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </section>`;

    elOut.innerHTML = banner + warnHtml + recHtml + filtHtml + alwaysHtml;
  }

  // Boot
  elCond.innerHTML = DB.conditions
    .map((c) => `<option value="${esc(c.condition_id)}">${esc(c.category)} — ${esc(c.condition_name)}</option>`)
    .join("");

  elCond.addEventListener("change", () => { activePreset = ""; renderPresets(); renderExclusions([]); run(); });
  [elAge, elMeds, elAllergy].forEach((el) => el.addEventListener("input", () => { activePreset = ""; renderPresets(); run(); }));
  [elPreg, ...document.querySelectorAll(".cond-chk")].forEach((el) => el.addEventListener("change", () => { activePreset = ""; renderPresets(); run(); }));
  $("printBtn").addEventListener("click", () => window.print());

  applyPreset(PRESETS[0]);
})();
