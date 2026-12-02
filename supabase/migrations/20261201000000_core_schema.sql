-- Hypothesis-First Trading Journal v2.0 - Core Database Schema & RLS

create extension if not exists "uuid-ossp";

-- 1. Profiles (1-1 with auth.users)
create table public.profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    avatar_path text,
    onboarding_completed boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 2. Workspaces (Tenant boundary)
create table public.workspaces (
    id uuid primary key default uuid_generate_v4(),
    name text not null,
    timezone text not null default 'UTC',
    base_currency text not null default 'USD',
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 3. Workspace Members (Role-based access)
create type public.workspace_role as enum ('owner', 'admin', 'editor', 'viewer');

create table public.workspace_members (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    role public.workspace_role not null default 'editor',
    status text not null default 'active',
    created_at timestamptz not null default now(),
    unique(workspace_id, user_id)
);

-- 4. Hypotheses
create type public.hypothesis_status as enum ('draft', 'ready_to_test', 'testing', 'evidence_review', 'supported', 'rejected', 'inconclusive', 'archived');

create table public.hypotheses (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    title text not null,
    status public.hypothesis_status not null default 'draft',
    owner_id uuid references auth.users(id),
    archived_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.hypothesis_versions (
    id uuid primary key default uuid_generate_v4(),
    hypothesis_id uuid not null references public.hypotheses(id) on delete cascade,
    version_no int not null default 1,
    statement text not null,
    market text not null,
    instrument text not null,
    session text not null,
    timeframe text not null,
    condition text not null,
    expected_outcome text not null,
    null_hypothesis text not null,
    entry_rules text,
    exit_rules text,
    risk_rules text,
    invalidation_rules text,
    exclusions text,
    success_metric text not null,
    sample_plan int not null default 30,
    tags text[] default '{}',
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now(),
    unique(hypothesis_id, version_no)
);

-- 5. Journal Forms & Custom Fields
create table public.journal_forms (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    name text not null,
    scope text not null default 'default',
    archived_at timestamptz,
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now()
);

create table public.journal_form_versions (
    id uuid primary key default uuid_generate_v4(),
    form_id uuid not null references public.journal_forms(id) on delete cascade,
    version_no int not null default 1,
    status text not null default 'draft', -- draft, published
    schema_snapshot jsonb not null default '{}',
    created_by uuid references auth.users(id),
    published_at timestamptz,
    created_at timestamptz not null default now(),
    unique(form_id, version_no)
);

create table public.journal_field_definitions (
    id uuid primary key default uuid_generate_v4(),
    form_version_id uuid not null references public.journal_form_versions(id) on delete cascade,
    field_key text not null,
    label text not null,
    field_type text not null,
    required boolean not null default false,
    sort_order int not null default 0,
    config jsonb not null default '{}',
    visibility_rule jsonb,
    calculation_expression text
);

-- 6. Experiments & Protocols
create type public.experiment_type as enum ('historical_backtest', 'paper_forward', 'live_forward');

create table public.experiments (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    hypothesis_id uuid not null references public.hypotheses(id) on delete cascade,
    hypothesis_version_id uuid not null references public.hypothesis_versions(id),
    name text not null,
    test_type public.experiment_type not null default 'historical_backtest',
    status text not null default 'planned', -- planned, in_progress, completed, cancelled
    created_by uuid references auth.users(id),
    started_at timestamptz,
    completed_at timestamptz,
    created_at timestamptz not null default now()
);

create table public.experiment_protocol_versions (
    id uuid primary key default uuid_generate_v4(),
    experiment_id uuid not null references public.experiments(id) on delete cascade,
    version_no int not null default 1,
    hypothesis_version_id uuid not null references public.hypothesis_versions(id),
    journal_form_version_id uuid not null references public.journal_form_versions(id),
    market text not null,
    timeframe text not null,
    start_date date not null,
    end_date date not null,
    inclusion_rules text,
    exclusion_rules text,
    cost_model jsonb not null default '{}',
    slippage text,
    target_sample int not null default 30,
    stopping_rule text,
    status text not null default 'locked',
    created_at timestamptz not null default now()
);

-- 7. Dataset Imports & Issues
create table public.dataset_imports (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    experiment_id uuid not null references public.experiments(id) on delete cascade,
    file_path text not null,
    source_mapping jsonb not null default '{}',
    checksum text,
    total_rows int not null default 0,
    accepted_rows int not null default 0,
    rejected_rows int not null default 0,
    status text not null default 'pending',
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now()
);

create table public.dataset_import_issues (
    id uuid primary key default uuid_generate_v4(),
    import_id uuid not null references public.dataset_imports(id) on delete cascade,
    row_number int not null,
    raw_payload jsonb not null default '{}',
    errors jsonb not null default '[]'
);

-- 8. Strategies & Strategy Versions
create table public.strategies (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    name text not null,
    status text not null default 'draft', -- draft, active, paused, retired
    created_by uuid references auth.users(id),
    archived_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.strategy_versions (
    id uuid primary key default uuid_generate_v4(),
    strategy_id uuid not null references public.strategies(id) on delete cascade,
    version_no int not null default 1,
    source_hypothesis_version_id uuid not null references public.hypothesis_versions(id),
    evidence_review_id uuid, -- linked after review
    rules_json jsonb not null default '{}',
    journal_form_version_id uuid not null references public.journal_form_versions(id),
    status text not null default 'active',
    effective_at timestamptz not null default now(),
    created_at timestamptz not null default now()
);

-- 9. Trades & Trade Field Values
create type public.trade_mode as enum ('backtest', 'paper', 'live');

create table public.trades (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    mode public.trade_mode not null default 'backtest',
    experiment_id uuid references public.experiments(id) on delete set null,
    strategy_version_id uuid references public.strategy_versions(id) on delete set null,
    form_version_id uuid not null references public.journal_form_versions(id),
    import_id uuid references public.dataset_imports(id) on delete set null,
    symbol text not null,
    timeframe text not null,
    side text not null, -- long, short
    occurred_at timestamptz not null,
    exit_occurred_at timestamptz,
    entry_price numeric not null,
    exit_price numeric not null,
    stop_loss numeric not null,
    take_profit numeric,
    quantity numeric not null,
    costs numeric not null default 0,
    outcome text not null, -- win, loss, breakeven
    r_multiple numeric,
    net_pnl numeric,
    notes text,
    post_trade_review text,
    status text not null default 'complete',
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.trade_field_values (
    trade_id uuid not null references public.trades(id) on delete cascade,
    field_definition_id uuid not null references public.journal_field_definitions(id) on delete cascade,
    form_version_id uuid not null references public.journal_form_versions(id),
    value jsonb not null default 'null',
    primary key (trade_id, field_definition_id)
);

-- 10. Attachments
create table public.attachments (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    trade_id uuid references public.trades(id) on delete cascade,
    hypothesis_version_id uuid references public.hypothesis_versions(id) on delete cascade,
    experiment_id uuid references public.experiments(id) on delete cascade,
    bucket_id text not null default 'trade-evidence',
    object_path text not null,
    mime_type text not null,
    byte_size bigint not null,
    checksum text,
    uploaded_by uuid references auth.users(id),
    created_at timestamptz not null default now()
);

-- 11. Analysis Runs, Segment Definitions & Evidence Reviews
create table public.analysis_runs (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    experiment_id uuid not null references public.experiments(id) on delete cascade,
    dataset_fingerprint text not null,
    filters jsonb not null default '{}',
    metrics jsonb not null default '{}',
    methodology text not null default 'standard_expectancy',
    calculation_version text not null default 'v2.0',
    status text not null default 'completed',
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now()
);

create table public.segment_definitions (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    experiment_id uuid not null references public.experiments(id) on delete cascade,
    name text not null,
    filter_definition jsonb not null default '{}',
    created_by uuid references auth.users(id),
    created_at timestamptz not null default now()
);

create table public.evidence_reviews (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    analysis_run_id uuid not null references public.analysis_runs(id) on delete cascade,
    checklist jsonb not null default '{}',
    decision text not null, -- continue_testing, revise, reject, inconclusive, promote_candidate
    rationale text not null,
    decided_by uuid references auth.users(id),
    decided_at timestamptz not null default now()
);

-- Add foreign key for strategy_versions.evidence_review_id now that evidence_reviews exists
alter table public.strategy_versions 
add constraint fk_strategy_evidence_review 
foreign key (evidence_review_id) references public.evidence_reviews(id);

-- 12. Audit Events
create table public.audit_events (
    id uuid primary key default uuid_generate_v4(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    actor_id uuid references auth.users(id),
    entity_type text not null,
    entity_id uuid not null,
    action text not null,
    before_state jsonb,
    after_state jsonb,
    created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.hypotheses enable row level security;
alter table public.hypothesis_versions enable row level security;
alter table public.journal_forms enable row level security;
alter table public.journal_form_versions enable row level security;
alter table public.journal_field_definitions enable row level security;
alter table public.experiments enable row level security;
alter table public.experiment_protocol_versions enable row level security;
alter table public.dataset_imports enable row level security;
alter table public.dataset_import_issues enable row level security;
alter table public.strategies enable row level security;
alter table public.strategy_versions enable row level security;
alter table public.trades enable row level security;
alter table public.trade_field_values enable row level security;
alter table public.attachments enable row level security;
alter table public.analysis_runs enable row level security;
alter table public.segment_definitions enable row level security;
alter table public.evidence_reviews enable row level security;
alter table public.audit_events enable row level security;

-- Helper function: check if current user is active workspace member
create or replace function public.is_workspace_member(p_workspace_id uuid)
returns boolean
security definer
set search_path = public
as $$
begin
    return exists (
        select 1 from public.workspace_members
        where workspace_id = p_workspace_id
          and user_id = auth.uid()
          and status = 'active'
    );
end;
$$ language plpgsql;

-- Profiles policies
create policy "Users can view own profile" on public.profiles for select using (user_id = auth.uid());
create policy "Users can update own profile" on public.profiles for update using (user_id = auth.uid());
create policy "Users can insert own profile" on public.profiles for insert with check (user_id = auth.uid());

-- Workspaces policies
create policy "Members can view workspace" on public.workspaces for select using (public.is_workspace_member(id));
create policy "Owner/Admin can update workspace" on public.workspaces for update using (
    exists (
        select 1 from public.workspace_members
        where workspace_id = id and user_id = auth.uid() and role in ('owner', 'admin')
    )
);
create policy "Authenticated users can create workspace" on public.workspaces for insert with check (created_by = auth.uid());

-- Workspace members policies
create policy "Members can view workspace members" on public.workspace_members for select using (public.is_workspace_member(workspace_id));
create policy "Owner/Admin can manage members" on public.workspace_members for all using (
    exists (
        select 1 from public.workspace_members wm
        where wm.workspace_id = workspace_id and wm.user_id = auth.uid() and wm.role in ('owner', 'admin')
    )
);

-- Macro generator for standard tenant table policies (select, insert, update)
-- We apply tenant-scoped policies across hypotheses, forms, experiments, trades, etc.

create policy "Workspace members select hypotheses" on public.hypotheses for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors insert hypotheses" on public.hypotheses for insert with check (public.is_workspace_member(workspace_id));
create policy "Workspace editors update hypotheses" on public.hypotheses for update using (public.is_workspace_member(workspace_id));

create policy "Workspace members select hypothesis_versions" on public.hypothesis_versions for select using (
    exists (select 1 from public.hypotheses h where h.id = hypothesis_id and public.is_workspace_member(h.workspace_id))
);
create policy "Workspace editors insert hypothesis_versions" on public.hypothesis_versions for insert with check (
    exists (select 1 from public.hypotheses h where h.id = hypothesis_id and public.is_workspace_member(h.workspace_id))
);

create policy "Workspace members select journal_forms" on public.journal_forms for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage journal_forms" on public.journal_forms for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select journal_form_versions" on public.journal_form_versions for select using (
    exists (select 1 from public.journal_forms f where f.id = form_id and public.is_workspace_member(f.workspace_id))
);
create policy "Workspace editors manage journal_form_versions" on public.journal_form_versions for all using (
    exists (select 1 from public.journal_forms f where f.id = form_id and public.is_workspace_member(f.workspace_id))
);

create policy "Workspace members select journal_field_definitions" on public.journal_field_definitions for select using (
    exists (
        select 1 from public.journal_form_versions fv
        join public.journal_forms f on f.id = fv.form_id
        where fv.id = form_version_id and public.is_workspace_member(f.workspace_id)
    )
);
create policy "Workspace editors manage journal_field_definitions" on public.journal_field_definitions for all using (
    exists (
        select 1 from public.journal_form_versions fv
        join public.journal_forms f on f.id = fv.form_id
        where fv.id = form_version_id and public.is_workspace_member(f.workspace_id)
    )
);

create policy "Workspace members select experiments" on public.experiments for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage experiments" on public.experiments for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select experiment_protocol_versions" on public.experiment_protocol_versions for select using (
    exists (select 1 from public.experiments e where e.id = experiment_id and public.is_workspace_member(e.workspace_id))
);
create policy "Workspace editors manage experiment_protocol_versions" on public.experiment_protocol_versions for all using (
    exists (select 1 from public.experiments e where e.id = experiment_id and public.is_workspace_member(e.workspace_id))
);

create policy "Workspace members select dataset_imports" on public.dataset_imports for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage dataset_imports" on public.dataset_imports for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select dataset_import_issues" on public.dataset_import_issues for select using (
    exists (select 1 from public.dataset_imports di where di.id = import_id and public.is_workspace_member(di.workspace_id))
);
create policy "Workspace editors manage dataset_import_issues" on public.dataset_import_issues for all using (
    exists (select 1 from public.dataset_imports di where di.id = import_id and public.is_workspace_member(di.workspace_id))
);

create policy "Workspace members select strategies" on public.strategies for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage strategies" on public.strategies for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select strategy_versions" on public.strategy_versions for select using (
    exists (select 1 from public.strategies s where s.id = strategy_id and public.is_workspace_member(s.workspace_id))
);
create policy "Workspace editors manage strategy_versions" on public.strategy_versions for all using (
    exists (select 1 from public.strategies s where s.id = strategy_id and public.is_workspace_member(s.workspace_id))
);

create policy "Workspace members select trades" on public.trades for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage trades" on public.trades for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select trade_field_values" on public.trade_field_values for select using (
    exists (select 1 from public.trades t where t.id = trade_id and public.is_workspace_member(t.workspace_id))
);
create policy "Workspace editors manage trade_field_values" on public.trade_field_values for all using (
    exists (select 1 from public.trades t where t.id = trade_id and public.is_workspace_member(t.workspace_id))
);

create policy "Workspace members select attachments" on public.attachments for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage attachments" on public.attachments for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select analysis_runs" on public.analysis_runs for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage analysis_runs" on public.analysis_runs for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select segment_definitions" on public.segment_definitions for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage segment_definitions" on public.segment_definitions for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select evidence_reviews" on public.evidence_reviews for select using (public.is_workspace_member(workspace_id));
create policy "Workspace editors manage evidence_reviews" on public.evidence_reviews for all using (public.is_workspace_member(workspace_id));

create policy "Workspace members select audit_events" on public.audit_events for select using (public.is_workspace_member(workspace_id));
create policy "Workspace system insert audit_events" on public.audit_events for insert with check (public.is_workspace_member(workspace_id));

-- ============================================================================
-- STORAGE BUCKET SETUP
-- ============================================================================
insert into storage.buckets (id, name, public) 
values ('trade-evidence', 'trade-evidence', false)
on conflict (id) do nothing;

create policy "Workspace members read trade-evidence"
on storage.objects for select
using (
    bucket_id = 'trade-evidence' 
    and public.is_workspace_member((storage.foldername(name))[1]::uuid)
);

create policy "Workspace editors upload trade-evidence"
on storage.objects for insert
with check (
    bucket_id = 'trade-evidence' 
    and public.is_workspace_member((storage.foldername(name))[1]::uuid)
);

-- ============================================================================
-- CORE ATOMIC RPC FUNCTIONS
-- ============================================================================

-- 1. Create workspace during onboarding
create or replace function public.create_workspace_for_current_user(p_name text, p_timezone text default 'UTC', p_base_currency text default 'USD')
returns uuid
security definer
set search_path = public
as $$
declare
    v_workspace_id uuid;
    v_user_id uuid;
begin
    v_user_id := auth.uid();
    if v_user_id is null then
        raise exception 'AUTH_REQUIRED';
    end if;

    insert into public.workspaces (name, timezone, base_currency, created_by)
    values (p_name, p_timezone, p_base_currency, v_user_id)
    returning id into v_workspace_id;

    insert into public.workspace_members (workspace_id, user_id, role, status)
    values (v_workspace_id, v_user_id, 'owner', 'active');

    -- Ensure profile exists
    insert into public.profiles (user_id, full_name)
    values (v_user_id, coalesce(current_setting('request.jwt.claim.email', true), 'Trader'))
    on conflict (user_id) do nothing;

    -- Seed a published default journal form so experiments and trades are usable immediately
    declare
        v_form_id uuid;
        v_version_id uuid;
    begin
        insert into public.journal_forms (workspace_id, name, scope, created_by)
        values (v_workspace_id, 'Standard Trade Journal', 'default', v_user_id)
        returning id into v_form_id;

        insert into public.journal_form_versions (form_id, version_no, status, schema_snapshot, created_by, published_at)
        values (v_form_id, 1, 'published', jsonb_build_object('version', 1, 'fields', 6), v_user_id, now())
        returning id into v_version_id;

        insert into public.journal_field_definitions
            (form_version_id, field_key, label, field_type, required, sort_order, config)
        values
            (v_version_id, 'setup_type', 'Setup Type', 'select', true, 1,
             jsonb_build_object('options', jsonb_build_array('breakout', 'pullback', 'reversal', 'range', 'trend-follow'))),
            (v_version_id, 'market_context', 'Market Context', 'textarea', false, 2, '{}'::jsonb),
            (v_version_id, 'confidence', 'Confidence', 'rating', true, 3,
             jsonb_build_object('min', 1, 'max', 5)),
            (v_version_id, 'followed_plan', 'Followed Plan', 'boolean', true, 4, '{}'::jsonb),
            (v_version_id, 'emotional_state', 'Emotional State', 'select', false, 5,
             jsonb_build_object('options', jsonb_build_array('calm', 'anxious', 'greedy', 'fearful', 'neutral'))),
            (v_version_id, 'post_trade_review', 'Post-trade Review', 'textarea', false, 6, '{}'::jsonb);
    end;

    return v_workspace_id;
end;
$$ language plpgsql;

-- 2. Start / stop an experiment (protocol row is created by the app)
create or replace function public.start_experiment(p_experiment_id uuid)
returns void
security definer
set search_path = public
as $$
declare
    v_workspace uuid;
begin
    select workspace_id into v_workspace from public.experiments where id = p_experiment_id;
    if v_workspace is null or not public.is_workspace_member(v_workspace) then
        raise exception 'NOT_AUTHORIZED';
    end if;

    update public.experiments
    set status = 'in_progress',
        started_at = coalesce(started_at, now())
    where id = p_experiment_id;

    update public.experiment_protocol_versions
    set status = 'locked'
    where experiment_id = p_experiment_id
      and version_no = (
        select max(version_no) from public.experiment_protocol_versions
        where experiment_id = p_experiment_id
      );
end;
$$ language plpgsql;

-- 3. Resolve the caller's default workspace
create or replace function public.current_workspace_id()
returns uuid
security definer
set search_path = public
as $$
declare
    v_workspace uuid;
begin
    select wm.workspace_id into v_workspace
    from public.workspace_members wm
    where wm.user_id = auth.uid()
      and wm.status = 'active'
    order by wm.created_at
    limit 1;

    if v_workspace is null then
        raise exception 'NO_WORKSPACE';
    end if;

    return v_workspace;
end;
$$ language plpgsql;

-- 4. Auto-provision a profile row for every new auth user
create or replace function public.handle_new_user()
returns trigger
security definer
set search_path = public
as $$
begin
    insert into public.profiles (user_id, full_name)
    values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
    on conflict (user_id) do nothing;
    return new;
end;
$$ language plpgsql;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- 5. Keep updated_at honest
create or replace function public.touch_updated_at()
returns trigger
as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger trg_hypotheses_touch before update on public.hypotheses
    for each row execute function public.touch_updated_at();
create trigger trg_workspaces_touch before update on public.workspaces
    for each row execute function public.touch_updated_at();
create trigger trg_trades_touch before update on public.trades
    for each row execute function public.touch_updated_at();
create trigger trg_strategies_touch before update on public.strategies
    for each row execute function public.touch_updated_at();
create trigger trg_profiles_touch before update on public.profiles
    for each row execute function public.touch_updated_at();

-- 6. Trades: server-side R-multiple / P&L so imported rows and API writes agree
create or replace function public.trades_compute_derived()
returns trigger
as $$
declare
    v_risk numeric;
    v_pnl numeric;
begin
    if new.stop_loss is null or new.entry_price is null or new.quantity is null or new.quantity = 0 then
        return new;
    end if;

    v_risk := abs(new.entry_price - new.stop_loss) * new.quantity;
    v_pnl := case when new.side = 'long'
                  then (new.exit_price - new.entry_price)
                  else (new.entry_price - new.exit_price)
             end * new.quantity - coalesce(new.costs, 0);

    new.net_pnl := v_pnl;
    if v_risk > 0 then
        new.r_multiple := round(v_pnl / v_risk, 4);
    end if;

    if new.outcome is null then
        new.outcome := case when v_pnl > 0 then 'win' when v_pnl < 0 then 'loss' else 'breakeven' end;
    end if;

    return new;
end;
$$ language plpgsql;

create trigger trg_trades_derived before insert or update on public.trades
    for each row execute function public.trades_compute_derived();

-- 7. Append-only audit trail on key entities
create or replace function public.write_audit_event()
returns trigger
security definer
set search_path = public
as $$
declare
    v_workspace uuid;
    v_entity uuid;
begin
    v_entity := coalesce(new.id, old.id);

    v_workspace := case tg_table_name
        when 'hypotheses' then coalesce(new.workspace_id, old.workspace_id)
        when 'experiments' then coalesce(new.workspace_id, old.workspace_id)
        when 'trades' then coalesce(new.workspace_id, old.workspace_id)
        when 'strategies' then coalesce(new.workspace_id, old.workspace_id)
        else null
    end;

    if v_workspace is null then
        return coalesce(new, old);
    end if;

    insert into public.audit_events (workspace_id, actor_id, entity_type, entity_id, action, before_state, after_state)
    values (
        v_workspace,
        auth.uid(),
        tg_table_name,
        v_entity,
        lower(tg_op),
        case when tg_op = 'INSERT' then null else to_jsonb(old) end,
        case when tg_op = 'DELETE' then null else to_jsonb(new) end
    );

    return coalesce(new, old);
end;
$$ language plpgsql;

create trigger trg_audit_hypotheses after insert or update or delete on public.hypotheses
    for each row execute function public.write_audit_event();
create trigger trg_audit_experiments after insert or update or delete on public.experiments
    for each row execute function public.write_audit_event();
create trigger trg_audit_trades after insert or update or delete on public.trades
    for each row execute function public.write_audit_event();
create trigger trg_audit_strategies after insert or update or delete on public.strategies
    for each row execute function public.write_audit_event();
