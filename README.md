# Hypothesis-First Trading Journal (v2.0)

Complete full-stack application architecture specification implementing the Hypothesis-First Trading Journal PRD v2.0.

## Core Features
1. **Hypothesis & Protocol Versioning:** Define falsifiable trading hypotheses, lock test protocols, and freeze experiment versions.
2. **Backtest & Live Capture:** Manual trade capture, CSV import with column mapping, and strategy monitoring.
3. **Custom Journal Forms:** Dynamic form builder with custom field types, calculations, and validation rules.
4. **Analytics & Segmentation:** Expectancy, win rate, profit factor, drawdown, and segment comparison.
5. **Evidence Review & Strategy Promotion:** Structured decision gates leading to versioned strategy playbooks.
6. **Supabase Backend:** Postgres database with RLS policies, secure Storage buckets, and Edge Functions.

## Monorepo Structure
- `apps/web`: React + Vite + TypeScript + Tailwind CSS (Desktop & Responsive Web)
- `apps/mobile`: Expo + React Native (Mobile App)
- `packages/domain`: Pure calculation and business logic (R-multiples, expectancy, drawdown)
- `packages/validation`: Zod schemas and shared form rules
- `packages/database-types`: Generated Supabase DB types
- `packages/supabase-client`: Typed web/mobile client factories
- `packages/design-tokens`: Shared design tokens
- `supabase`: Database migrations, seed data, and Edge Functions

## Getting Started
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Configure environment variables (`.env` from `.env.example`).
3. Run local Supabase stack & migrations:
   ```bash
   supabase start
   supabase db reset
   ```
4. Run web development server:
   ```bash
   pnpm dev:web
   ```
