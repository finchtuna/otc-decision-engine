"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWizardState, type IntakeData } from "@/hooks/useWizardState";
import { matchSymptoms } from "@/lib/api-client";
import { validateIntake, hasErrors, type ValidationErrors } from "@/lib/validation";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TagInput } from "@/components/ui/TagInput";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const ageUnitOptions = [
  { value: "years", label: "Years" },
  { value: "months", label: "Months" },
  { value: "weeks", label: "Weeks" },
  { value: "days", label: "Days" },
];

const pregnancyOptions = [
  { value: "not_pregnant", label: "Not pregnant" },
  { value: "pregnant", label: "Pregnant" },
  { value: "unknown", label: "Unknown / N/A" },
];

export function IntakeForm() {
  const { state, dispatch } = useWizardState();
  const router = useRouter();

  // Form state
  const [ageValue, setAgeValue] = useState(state.intake?.ageValue ?? 0);
  const [ageUnit, setAgeUnit] = useState<IntakeData["ageUnit"]>(state.intake?.ageUnit ?? "years");
  const [medications, setMedications] = useState<string[]>(state.intake?.currentMedications ?? []);
  const [allergies, setAllergies] = useState<string[]>(state.intake?.allergies ?? []);
  const [pregnancyStatus, setPregnancyStatus] = useState<IntakeData["pregnancyStatus"]>(state.intake?.pregnancyStatus ?? "not_pregnant");
  const [breastfeeding, setBreastfeeding] = useState(state.intake?.breastfeeding ?? false);
  const [medicalConditions, setMedicalConditions] = useState<string[]>(state.intake?.medicalConditions ?? []);
  const [symptomDescription, setSymptomDescription] = useState(state.intake?.symptomDescription ?? "");
  const [errors, setErrors] = useState<ValidationErrors>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData: IntakeData = {
      ageValue,
      ageUnit,
      currentMedications: medications,
      allergies,
      pregnancyStatus,
      breastfeeding,
      medicalConditions,
      symptomDescription: symptomDescription.trim(),
    };

    const validationErrors = validateIntake(formData);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    dispatch({ type: "SET_INTAKE", payload: formData });
    dispatch({ type: "SET_LOADING", payload: true });

    try {
      const result = await matchSymptoms(symptomDescription);
      dispatch({ type: "SET_MATCHES", payload: { matches: result.matches, aiUsed: result.aiUsed } });
      router.push("/conditions");
    } catch (err) {
      dispatch({ type: "SET_ERROR", payload: err instanceof Error ? err.message : "Failed to match symptoms" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up" noValidate>
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Patient Information</h2>

      {state.error && (
        <Alert variant="danger" title="Error">
          {state.error}
        </Alert>
      )}

      {/* Age */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            label="Age"
            type="number"
            min={0}
            value={ageValue || ""}
            onChange={(e) => setAgeValue(Number(e.target.value))}
            error={errors.ageValue}
            placeholder="Enter age"
          />
        </div>
        <div className="w-32">
          <Select
            label="Unit"
            options={ageUnitOptions}
            value={ageUnit}
            onChange={(e) => setAgeUnit(e.target.value as IntakeData["ageUnit"])}
          />
        </div>
      </div>

      {/* Symptoms */}
      <Textarea
        label="Describe symptoms"
        value={symptomDescription}
        onChange={(e) => setSymptomDescription(e.target.value)}
        placeholder="e.g., headache for 2 days, mild throbbing pain behind eyes"
        error={errors.symptomDescription}
        rows={3}
      />

      {/* Medications */}
      <TagInput
        label="Current medications"
        placeholder="Type medication name, press Enter"
        tags={medications}
        onTagsChange={setMedications}
      />

      {/* Allergies */}
      <TagInput
        label="Drug allergies"
        placeholder="Type allergy, press Enter"
        tags={allergies}
        onTagsChange={setAllergies}
      />

      {/* Medical conditions */}
      <TagInput
        label="Medical conditions"
        placeholder="e.g., hypertension, diabetes"
        tags={medicalConditions}
        onTagsChange={setMedicalConditions}
      />

      {/* Pregnancy & breastfeeding */}
      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <Select
            label="Pregnancy status"
            options={pregnancyOptions}
            value={pregnancyStatus}
            onChange={(e) => setPregnancyStatus(e.target.value as IntakeData["pregnancyStatus"])}
          />
        </div>
        <label className="flex items-center gap-2 pb-2 cursor-pointer">
          <input
            type="checkbox"
            checked={breastfeeding}
            onChange={(e) => setBreastfeeding(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">Breastfeeding</span>
        </label>
      </div>

      <Button type="submit" size="lg" loading={state.loading} className="w-full">
        Find matching conditions
      </Button>
    </form>
  );
}
