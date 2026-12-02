import { z } from 'zod';

// ─── Auth ───────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signupSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ─── Onboarding ─────────────────────────────────────────────────────────────
export const onboardingSchema = z.object({
  workspace_name: z.string().min(1, 'Workspace name is required'),
  timezone: z.string().min(1, 'Select a timezone'),
  base_currency: z.string().min(1, 'Select a currency'),
});

// ─── Hypothesis ─────────────────────────────────────────────────────────────
export const hypothesisSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  statement: z.string().min(10, 'Statement must be at least 10 characters'),
  market: z.string().min(1, 'Select a market'),
  instrument: z.string().min(1, 'Instrument is required'),
  session: z.string().min(1, 'Session is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  condition: z.string().min(1, 'Condition is required'),
  expected_outcome: z.string().min(1, 'Expected outcome is required'),
  null_hypothesis: z.string().min(1, 'Null hypothesis is required'),
  entry_rules: z.string().optional(),
  exit_rules: z.string().optional(),
  risk_rules: z.string().optional(),
  invalidation_rules: z.string().min(1, 'Invalidation rules are required'),
  exclusions: z.string().optional(),
  success_metric: z.string().min(1, 'Success metric is required'),
  sample_plan: z.coerce.number().int().min(1, 'Sample plan must be at least 1'),
  tags: z.array(z.string()).default([]),
});

// ─── Experiment ─────────────────────────────────────────────────────────────
export const experimentSchema = z.object({
  hypothesis_id: z.string().min(1, 'Select a hypothesis'),
  hypothesis_version_id: z.string().min(1, 'Select a version'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  test_type: z.enum(['historical_backtest', 'paper_forward', 'live_forward']),
  journal_form_version_id: z.string().min(1, 'Select a journal form'),
  market: z.string().optional(),
  timeframe: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

// ─── Trade ──────────────────────────────────────────────────────────────────
export const tradeSchema = z.object({
  mode: z.enum(['backtest', 'paper', 'live']),
  form_version_id: z.string().min(1, 'Select a journal form'),
  experiment_id: z.string().nullish(),
  strategy_version_id: z.string().nullish(),
  symbol: z.string().min(1, 'Symbol is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  side: z.enum(['long', 'short']),
  occurred_at: z.string().min(1, 'Entry date/time is required'),
  exit_occurred_at: z.string().optional(),
  entry_price: z.coerce.number().positive('Entry price must be positive'),
  exit_price: z.coerce.number().positive('Exit price must be positive'),
  stop_loss: z.coerce.number().positive('Stop loss must be positive'),
  take_profit: z.coerce.number().positive().optional(),
  quantity: z.coerce.number().positive('Quantity must be positive'),
  costs: z.coerce.number().min(0, 'Costs cannot be negative').default(0),
  outcome: z.enum(['win', 'loss', 'breakeven']),
  notes: z.string().optional(),
  post_trade_review: z.string().optional(),
});

// ─── Journal Form Builder ───────────────────────────────────────────────────
export const fieldTypes = [
  'text',
  'textarea',
  'number',
  'date',
  'datetime',
  'boolean',
  'select',
  'rating',
  'url',
  'image',
  'file',
  'calculated',
] as const;

export const fieldDefinitionSchema = z.object({
  field_key: z.string().min(1).regex(/^[a-z_][a-z0-9_]*$/, 'Use snake_case'),
  label: z.string().min(1, 'Label is required'),
  field_type: z.enum(fieldTypes),
  required: z.boolean().default(false),
  sort_order: z.number().int().min(0),
  config: z.record(z.unknown()).default({}),
  validation: z
    .object({
      min: z.number().optional(),
      max: z.number().optional(),
      pattern: z.string().optional(),
    })
    .optional(),
  visibility_condition: z
    .object({
      field_key: z.string(),
      operator: z.enum(['eq', 'neq', 'gt', 'lt', 'in']),
      value: z.unknown(),
    })
    .optional(),
});

export const journalFormSchema = z.object({
  name: z.string().min(1, 'Form name is required'),
  scope: z.enum(['default', 'experiment', 'strategy']).default('default'),
  fields: z.array(fieldDefinitionSchema).min(1, 'At least one field is required'),
});

// ─── Evidence Review ────────────────────────────────────────────────────────
export const evidenceDecisionSchema = z.object({
  experiment_id: z.string().min(1),
  decision: z.enum(['continue', 'revise', 'reject', 'inconclusive', 'promote']),
  rationale: z.string().min(10, 'Rationale must be at least 10 characters'),
  checklist: z.record(z.boolean()).default({}),
});

// ─── Type exports ───────────────────────────────────────────────────────────
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type HypothesisInput = z.infer<typeof hypothesisSchema>;
export type ExperimentInput = z.infer<typeof experimentSchema>;
export type TradeInput = z.infer<typeof tradeSchema>;
export type FieldDefinition = z.infer<typeof fieldDefinitionSchema>;
export type JournalFormInput = z.infer<typeof journalFormSchema>;
export type EvidenceDecision = z.infer<typeof evidenceDecisionSchema>;