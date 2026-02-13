"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type Dispatch,
} from "react";

// ── Types ────────────────────────────────────────────────────────────

export type WizardStep = "intake" | "conditions" | "triage" | "recommendation";

export interface IntakeData {
  ageValue: number;
  ageUnit: "days" | "weeks" | "months" | "years";
  currentMedications: string[];
  allergies: string[];
  pregnancyStatus: "pregnant" | "not_pregnant" | "unknown";
  breastfeeding: boolean;
  medicalConditions: string[];
  symptomDescription: string;
  symptomDuration?: string;
}

export interface ConditionMatch {
  conditionId: string;
  conditionName: string;
  confidence: number;
  category: string;
  matchedTerms: string[];
}

export interface TriageQuestion {
  index: number;
  question: string;
}

export interface TriageAnswerData {
  questionIndex: number;
  question: string;
  answer: boolean;
}

export interface RecommendationData {
  conditionId: string;
  conditionName: string;
  outcome: "recommend" | "refer" | "emergency";
  recommendedIngredients: unknown[];
  filteredIngredients: unknown[];
  overlapWarnings: unknown[];
  safetyFlags: unknown[];
  nonDrugMeasures: string[];
  whenToSeeDoctor: string[];
  maxSelfTreatmentDuration: string;
  referral?: unknown;
}

export interface WizardState {
  currentStep: WizardStep;
  intake: IntakeData | null;
  conditionMatches: ConditionMatch[];
  selectedConditionId: string | null;
  triageQuestions: TriageQuestion[];
  triageAnswers: TriageAnswerData[];
  recommendation: RecommendationData | null;
  aiUsed: boolean;
  loading: boolean;
  error: string | null;
}

// ── Actions ──────────────────────────────────────────────────────────

type WizardAction =
  | { type: "SET_INTAKE"; payload: IntakeData }
  | { type: "SET_MATCHES"; payload: { matches: ConditionMatch[]; aiUsed: boolean } }
  | { type: "SELECT_CONDITION"; payload: string }
  | { type: "SET_TRIAGE_QUESTIONS"; payload: TriageQuestion[] }
  | { type: "ANSWER_TRIAGE"; payload: TriageAnswerData }
  | { type: "SET_RECOMMENDATION"; payload: RecommendationData }
  | { type: "GO_TO_STEP"; payload: WizardStep }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "RESET" };

// ── Initial state ────────────────────────────────────────────────────

export const initialWizardState: WizardState = {
  currentStep: "intake",
  intake: null,
  conditionMatches: [],
  selectedConditionId: null,
  triageQuestions: [],
  triageAnswers: [],
  recommendation: null,
  aiUsed: false,
  loading: false,
  error: null,
};

// ── Reducer ──────────────────────────────────────────────────────────

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SET_INTAKE":
      return { ...state, intake: action.payload, error: null };
    case "SET_MATCHES":
      return {
        ...state,
        conditionMatches: action.payload.matches,
        aiUsed: action.payload.aiUsed,
        currentStep: "conditions",
        loading: false,
        error: null,
      };
    case "SELECT_CONDITION":
      return { ...state, selectedConditionId: action.payload, error: null };
    case "SET_TRIAGE_QUESTIONS":
      return {
        ...state,
        triageQuestions: action.payload,
        triageAnswers: [],
        currentStep: "triage",
        loading: false,
        error: null,
      };
    case "ANSWER_TRIAGE":
      return {
        ...state,
        triageAnswers: [...state.triageAnswers, action.payload],
      };
    case "SET_RECOMMENDATION":
      return {
        ...state,
        recommendation: action.payload,
        currentStep: "recommendation",
        loading: false,
        error: null,
      };
    case "GO_TO_STEP":
      return { ...state, currentStep: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload, error: null };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "RESET":
      return initialWizardState;
    default:
      return state;
  }
}

// ── Context ──────────────────────────────────────────────────────────

interface WizardContextValue {
  state: WizardState;
  dispatch: Dispatch<WizardAction>;
}

export const WizardContext = createContext<WizardContextValue>({
  state: initialWizardState,
  dispatch: () => {},
});

export function useWizardState() {
  return useContext(WizardContext);
}

const STORAGE_KEY = "otc-wizard-state";

export function useWizardReducer() {
  const [state, dispatch] = useReducer(wizardReducer, initialWizardState);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<WizardState>;
        if (parsed.intake) dispatch({ type: "SET_INTAKE", payload: parsed.intake });
        if (parsed.conditionMatches?.length) {
          dispatch({
            type: "SET_MATCHES",
            payload: { matches: parsed.conditionMatches, aiUsed: parsed.aiUsed ?? false },
          });
        }
        if (parsed.selectedConditionId) {
          dispatch({ type: "SELECT_CONDITION", payload: parsed.selectedConditionId });
        }
        if (parsed.triageQuestions?.length) {
          dispatch({ type: "SET_TRIAGE_QUESTIONS", payload: parsed.triageQuestions });
        }
        if (parsed.triageAnswers?.length) {
          for (const a of parsed.triageAnswers) {
            dispatch({ type: "ANSWER_TRIAGE", payload: a });
          }
        }
        if (parsed.recommendation) {
          dispatch({ type: "SET_RECOMMENDATION", payload: parsed.recommendation });
        }
        if (parsed.currentStep) {
          dispatch({ type: "GO_TO_STEP", payload: parsed.currentStep });
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  // Persist to localStorage on change (debounced by React batching)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full
    }
  }, [state]);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return { state, dispatch, reset };
}
