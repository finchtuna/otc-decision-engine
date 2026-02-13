# OTC Decision Engine (TeleOTC)

An AI-powered OTC medication recommendation system that uses a clinically validated database as the single source of truth.

## How It Works

1. User describes symptoms in plain English
2. System collects clinical intake (age, meds, allergies, pregnancy, conditions)
3. Matches symptoms to a condition in the database
4. Runs triage questions and checks exclusions/red flags
5. Filters ingredients by patient profile
6. Checks for dangerous medication overlaps (Big 3)
7. Returns specific active ingredient recommendations with dosing and warnings
8. Shows brand-name products and store-brand equivalents

## Architecture

**Database-first.** The clinical database is the SINGLE SOURCE OF TRUTH. The LLM interprets user input and formats output -- it NEVER generates or embellishes clinical content.

See [docs/architecture.md](docs/architecture.md) for details.

## Setup

```bash
npm install
cp .env.example .env  # Add your Anthropic API key
```

## Running Tests

```bash
npx vitest run                    # All tests
npx vitest run tests/validation   # Clinical validation suite (109 tests)
npx vitest run tests/unit         # Unit tests
```

## Project Status

See [plan.md](plan.md) for development phases and [corrections.md](corrections.md) for known issues from POC validation.

## Safety

This system enforces strict safety invariants. See [docs/safety-invariants.md](docs/safety-invariants.md).

**This tool is for informational purposes only and is not a substitute for professional medical advice.**
