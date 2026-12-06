-- =============================================================================
-- H.P. Smart Steel Door (Pvt) Ltd. — Customer Enquiries Schema
-- Table: public.customer_enquiries
-- Security model:
--   * RLS enabled on customer_enquiries.
--   * Anonymous visitors (anon) have ZERO direct table privileges; all submissions
--     go through POST /api/enquiries which enforces validation, spam checks,
--     rate limiting, duplicate detection, and writes via the server-only service role.
--   * Active authenticated staff members (public.current_staff_role() IS NOT NULL)
--     may SELECT enquiries for the private /admin/enquiries dashboard; all status
--     and staff-note updates go through authorised Server Actions.
-- =============================================================================

create table if not exists public.customer_enquiries (
  id                         uuid primary key default gen_random_uuid(),
  reference_code             text not null unique check (reference_code ~ '^ENQ-[0-9]{8}-[A-Z0-9]{4,8}$'),
  category                   text not null check (category in ('steel-lorry-bodies', 'aluminium-lorry-bodies', 'bathroom-doors', 'general')),
  customer_name              text not null check (char_length(customer_name) between 2 and 120),
  phone                      text not null check (char_length(phone) between 7 and 32),
  email                      text check (email is null or char_length(email) <= 320),
  location                   text check (location is null or char_length(location) <= 160),
  message                    text not null check (char_length(message) between 10 and 3000),
  source_path                text not null default '/' check (char_length(source_path) <= 120),
  status                     text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed', 'spam')),
  staff_notes                text check (staff_notes is null or char_length(staff_notes) <= 2000),
  dedup_hash                 text not null check (dedup_hash ~ '^[0-9a-f]{64}$'),
  ip_hash                    text check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$'),
  email_notification_status  text not null default 'not_configured' check (email_notification_status in ('sent', 'failed', 'not_configured')),
  email_notification_error   text check (email_notification_error is null or char_length(email_notification_error) <= 500),
  updated_by                 uuid references auth.users (id) on delete set null,
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);

create index if not exists customer_enquiries_created_idx
  on public.customer_enquiries (created_at desc);

create index if not exists customer_enquiries_status_created_idx
  on public.customer_enquiries (status, created_at desc);

create index if not exists customer_enquiries_dedup_created_idx
  on public.customer_enquiries (dedup_hash, created_at desc);

create index if not exists customer_enquiries_ip_created_idx
  on public.customer_enquiries (ip_hash, created_at desc)
  where ip_hash is not null;

drop trigger if exists customer_enquiries_set_updated_at on public.customer_enquiries;
create trigger customer_enquiries_set_updated_at
  before update on public.customer_enquiries
  for each row execute function public.set_updated_at();

-- Row Level Security: staff-only read, server-only writes
alter table public.customer_enquiries enable row level security;

revoke all on public.customer_enquiries from public, anon;
revoke insert, update, delete, truncate on public.customer_enquiries from authenticated;
grant select on public.customer_enquiries to authenticated;

drop policy if exists "active staff read customer enquiries" on public.customer_enquiries;
create policy "active staff read customer enquiries"
  on public.customer_enquiries for select to authenticated
  using ((select public.current_staff_role()) is not null);

-- Allow audit_logs to tag enquiry management events cleanly
alter table public.audit_logs drop constraint if exists audit_logs_target_type_check;
alter table public.audit_logs
  add constraint audit_logs_target_type_check
  check (target_type in ('image', 'staff', 'system', 'enquiry'));
