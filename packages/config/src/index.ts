/**
 * Shared application configuration constants.
 * Values here are non-secret; secrets come from environment variables.
 */

export const APP_NAME = 'Hypothesis Trading Journal';
export const APP_VERSION = '2.0.0';

export const TIMEFRAMES = [
  '1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W',
] as const;

export const MARKETS = [
  'Forex', 'Futures', 'Equities', 'Crypto', 'Options', 'CFDs',
] as const;

export const SESSIONS = [
  'Asia', 'London', 'New York', 'Overlap', 'After Hours',
] as const;

export const TRADE_MODES = ['backtest', 'paper', 'live'] as const;

export const TEST_TYPES = [
  'historical_backtest',
  'paper_forward',
  'live_forward',
] as const;

export const HYPOTHESIS_STATUSES = [
  'draft',
  'ready_to_test',
  'testing',
  'evidence_review',
  'supported',
  'rejected',
  'inconclusive',
  'archived',
] as const;

export const EXPERIMENT_STATUSES = [
  'draft',
  'in_progress',
  'paused',
  'completed',
  'archived',
] as const;

export const STRATEGY_STATUSES = [
  'candidate',
  'active',
  'paused',
  'retired',
] as const;

export const EVIDENCE_DECISIONS = [
  'continue',
  'revise',
  'reject',
  'inconclusive',
  'promote',
] as const;

export const WORKSPACE_ROLES = ['owner', 'admin', 'editor', 'viewer'] as const;

export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'SGD', 'HKD', 'INR',
] as const;

export const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Australia/Sydney',
] as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 25,
  MAX_PAGE_SIZE: 100,
} as const;

export const FIELD_TYPES = [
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