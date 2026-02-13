import { type Page, expect } from "@playwright/test";

export interface IntakeOptions {
  age?: number;
  ageUnit?: string;
  symptoms: string;
  medications?: string[];
  allergies?: string[];
  conditions?: string[];
  pregnancyStatus?: string;
  breastfeeding?: boolean;
}

/**
 * Wait for the page to be fully hydrated (React event handlers attached).
 */
async function waitForHydration(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(100);
}

/**
 * Fill the intake form and submit.
 * Assumes the page is already on /intake.
 */
export async function fillIntake(page: Page, opts: IntakeOptions) {
  await waitForHydration(page);

  // Age — use role-based selector for better reliability
  const ageInput = page.getByRole("spinbutton", { name: /age/i });
  await ageInput.fill(String(opts.age ?? 35));

  if (opts.ageUnit) {
    await page.getByRole("combobox", { name: /unit/i }).selectOption(opts.ageUnit);
  }

  // Symptoms
  const symptomTextarea = page.getByRole("textbox", { name: /describe symptoms/i });
  await symptomTextarea.fill(opts.symptoms);

  // Tag inputs: medications, allergies, conditions
  if (opts.medications?.length) {
    const medInput = page.getByRole("textbox", { name: /current medications/i });
    for (const med of opts.medications) {
      await medInput.fill(med);
      await medInput.press("Enter");
    }
  }

  if (opts.allergies?.length) {
    const allergyInput = page.getByRole("textbox", { name: /drug allergies/i });
    for (const allergy of opts.allergies) {
      await allergyInput.fill(allergy);
      await allergyInput.press("Enter");
    }
  }

  if (opts.conditions?.length) {
    const condInput = page.getByRole("textbox", { name: /medical conditions/i });
    for (const cond of opts.conditions) {
      await condInput.fill(cond);
      await condInput.press("Enter");
    }
  }

  if (opts.pregnancyStatus) {
    await page
      .getByRole("combobox", { name: /pregnancy/i })
      .selectOption(opts.pregnancyStatus);
  }

  if (opts.breastfeeding) {
    await page.getByRole("checkbox", { name: /breastfeeding/i }).check();
  }

  // Submit
  await page.getByRole("button", { name: /find matching/i }).click();
}

/**
 * Select the first condition and continue to triage.
 */
export async function selectFirstCondition(page: Page) {
  // Wait for condition cards to appear
  await page.locator('[role="radio"]').first().waitFor({ timeout: 15_000 });
  await page.locator('[role="radio"]').first().click();
  await page.getByRole("button", { name: /continue/i }).click();
}

/**
 * Answer all triage questions with the given answer.
 * Waits for each question's button to appear before clicking.
 */
export async function answerAllTriage(page: Page, answer: "yes" | "no") {
  const btnName = answer === "yes" ? "Yes" : "No";

  // Wait for the first Yes/No button to appear
  await page.getByRole("button", { name: btnName, exact: true }).waitFor({ timeout: 10_000 });

  // Keep clicking until we either run out of questions or get redirected
  for (let i = 0; i < 30; i++) {
    const btn = page.getByRole("button", { name: btnName, exact: true });
    const visible = await btn.isVisible().catch(() => false);
    if (!visible) break;
    await btn.click();
    // Wait for state to update — the next question to render or loading to show
    await page.waitForTimeout(300);
  }
}
