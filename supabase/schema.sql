-- Seller Dost AI initial multi-tenant foundation.
-- Apply only after creating a Supabase project and reviewing RLS policies.
create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  sku text,
  title text not null,
  description text,
  category text,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  marketplace text not null check (marketplace in ('meesho','amazon','flipkart','shopify','etsy')),
  status text not null default 'not_connected',
  external_account_id text,
  credentials_secret_ref text,
  created_at timestamptz not null default now(),
  unique(workspace_id, marketplace)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  marketplace text not null,
  external_order_id text not null,
  order_status text not null default 'imported',
  currency text not null default 'INR',
  gross_amount numeric(12,2) not null default 0,
  ordered_at timestamptz,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  unique(workspace_id, marketplace, external_order_id)
);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.products enable row level security;
alter table public.marketplace_connections enable row level security;
alter table public.orders enable row level security;

-- Membership-based policies are intentionally added in the next security-reviewed migration.
-- Do not expose service-role credentials in client-side code.
