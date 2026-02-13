import type { IntakeData } from "@/hooks/useWizardState";

export interface ValidationErrors {
  ageValue?: string;
  symptomDescription?: string;
}

export function validateIntake(data: Partial<IntakeData>): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.ageValue || data.ageValue <= 0) {
    errors.ageValue = "Please enter a valid age";
  } else if (data.ageUnit === "years" && data.ageValue > 120) {
    errors.ageValue = "Please enter a realistic age";
  }

  if (!data.symptomDescription?.trim()) {
    errors.symptomDescription = "Please describe the symptoms";
  } else if (data.symptomDescription.trim().length < 3) {
    errors.symptomDescription = "Please provide more detail about the symptoms";
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}
