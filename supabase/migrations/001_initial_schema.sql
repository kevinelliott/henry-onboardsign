-- Organizations (HR company accounts)
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  logo_url text,
  stripe_customer_id text,
  plan text default 'free' check (plan in ('free', 'starter', 'pro')),
  created_at timestamptz default now()
);

-- HR Users
create table if not exists hr_users (
  id uuid primary key references auth.users(id),
  org_id uuid references organizations(id),
  email text not null,
  name text,
  role text default 'admin',
  created_at timestamptz default now()
);

-- Document Templates (offer letter, NDA, etc.)
create table if not exists document_templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id),
  name text not null,
  type text not null check (type in ('offer_letter', 'nda', 'direct_deposit', 'benefits', 'policy', 'custom')),
  content text not null,
  requires_signature boolean default true,
  created_at timestamptz default now()
);

-- Onboarding Packets
create table if not exists packets (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id),
  token text unique not null default encode(gen_random_bytes(32), 'hex'),
  employee_name text not null,
  employee_email text not null,
  employee_title text,
  start_date date,
  status text default 'pending' check (status in ('pending', 'in_progress', 'completed', 'expired')),
  it_provisioned boolean default false,
  hr_confirmed boolean default false,
  completed_at timestamptz,
  expires_at timestamptz default (now() + interval '30 days'),
  created_at timestamptz default now(),
  created_by uuid references hr_users(id)
);

-- Packet Documents (instances of templates in a packet)
create table if not exists packet_documents (
  id uuid primary key default gen_random_uuid(),
  packet_id uuid references packets(id) on delete cascade,
  template_id uuid references document_templates(id),
  name text not null,
  type text not null,
  content text not null,
  requires_signature boolean default true,
  signed_at timestamptz,
  signature_data text,
  ip_address text,
  status text default 'pending' check (status in ('pending', 'viewed', 'signed', 'skipped')),
  order_index integer default 0,
  created_at timestamptz default now()
);

-- IT Provisioning Requests
create table if not exists provisioning_requests (
  id uuid primary key default gen_random_uuid(),
  packet_id uuid references packets(id) on delete cascade,
  systems text[] default '{}',
  credentials jsonb default '{}',
  released_at timestamptz,
  released_by uuid references hr_users(id),
  created_at timestamptz default now()
);
