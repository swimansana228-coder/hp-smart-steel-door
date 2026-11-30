-- =============================================================================
-- H.P. Smart Steel Door — Admin CMS schema
-- Tables: staff_members, project_images, audit_logs
-- Security model:
--   * RLS enabled on every table.
--   * Active staff (authenticated) may SELECT. No INSERT/UPDATE/DELETE policies exist for
--     anon/authenticated: every write goes through server actions that verify the session and
--     role and then use the service role.
--   * Visitors (anon) read published images ONLY through list_published_project_images().
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.staff_role as enum ('owner', 'administrator', 'editor');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.project_image_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Shared trigger: updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- staff_members
-- ---------------------------------------------------------------------------
create table if not exists public.staff_members (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  email              text not null check (char_length(email) between 3 and 320),
  role               public.staff_role not null default 'editor',
  is_active          boolean not null default true,
  is_protected_owner boolean not null default false,
  invited_by         uuid references auth.users (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint staff_protected_owner_is_active_owner
    check (not is_protected_owner or (role = 'owner' and is_active))
);

create unique index if not exists staff_members_email_key
  on public.staff_members (lower(email));
-- At most one protected (bootstrap) Owner.
create unique index if not exists staff_members_single_protected_owner
  on public.staff_members (is_protected_owner) where is_protected_owner;

drop trigger if exists staff_members_set_updated_at on public.staff_members;
create trigger staff_members_set_updated_at
  before update on public.staff_members
  for each row execute function public.set_updated_at();

-- Protect the bootstrap Owner from deletion, deactivation or downgrade — even by the service role.
create or replace function public.protect_bootstrap_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.is_protected_owner then
      raise exception 'The protected Owner account cannot be removed.' using errcode = 'P0001';
    end if;
    return old;
  end if;

  if old.is_protected_owner and (
       new.role <> 'owner' or not new.is_active or not new.is_protected_owner
     ) then
    raise exception 'The protected Owner account cannot be downgraded or disabled.' using errcode = 'P0001';
  end if;

  if new.is_protected_owner and not old.is_protected_owner then
    raise exception 'Protected Owner status can only be granted by bootstrap_first_owner().' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists staff_members_protect_owner on public.staff_members;
create trigger staff_members_protect_owner
  before update or delete on public.staff_members
  for each row execute function public.protect_bootstrap_owner();

-- ---------------------------------------------------------------------------
-- project_images
-- ---------------------------------------------------------------------------
create table if not exists public.project_images (
  id                      uuid primary key default gen_random_uuid(),
  title                   text not null check (char_length(title) between 1 and 160),
  description             text check (description is null or char_length(description) <= 2000),
  alt_text                text not null check (char_length(alt_text) between 1 and 300),
  -- NULL = internal "Needs Classification" queue. Only three public categories are permitted.
  category                text check (category in ('steel-lorry-bodies', 'aluminium-lorry-bodies', 'bathroom-doors')),
  status                  public.project_image_status not null default 'draft',
  project_stage           text check (project_stage in ('completed', 'fabrication')),
  private_storage_path    text not null unique,
  preview_storage_path    text unique,
  public_storage_path     text unique,
  original_filename       text check (original_filename is null or char_length(original_filename) <= 255),
  mime_type               text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size               bigint not null check (file_size > 0),
  width                   integer not null check (width > 0),
  height                  integer not null check (height > 0),
  public_width            integer check (public_width > 0),
  public_height           integer check (public_height > 0),
  content_hash            text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  source_key              text unique,
  sort_order              integer not null default 0,
  is_featured             boolean not null default false,
  privacy_review_required boolean not null default false,
  hold_reason             text check (hold_reason is null or char_length(hold_reason) <= 500),
  created_by              uuid references auth.users (id) on delete set null,
  updated_by              uuid references auth.users (id) on delete set null,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  published_at            timestamptz,
  deleted_at              timestamptz,

  -- A published image must be complete, categorised, cleared and not in Trash.
  constraint project_images_published_requirements check (
    status <> 'published' or (
      category is not null
      and public_storage_path is not null
      and public_width is not null
      and public_height is not null
      and published_at is not null
      and not privacy_review_required
      and deleted_at is null
    )
  ),
  -- Unpublished images never keep a public copy.
  constraint project_images_public_copy_only_when_published
    check (status = 'published' or public_storage_path is null)
);

-- Duplicate detection: one live record per original file content.
create unique index if not exists project_images_live_content_hash
  on public.project_images (content_hash) where deleted_at is null;
create index if not exists project_images_gallery_idx
  on public.project_images (category, status, sort_order) where deleted_at is null;
create index if not exists project_images_deleted_idx
  on public.project_images (deleted_at) where deleted_at is not null;

drop trigger if exists project_images_set_updated_at on public.project_images;
create trigger project_images_set_updated_at
  before update on public.project_images
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- audit_logs (append-only)
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid,                -- no FK: history survives account removal
  actor_email text,
  action      text not null check (action ~ '^[a-z_]+(\.[a-z_]+)+$'),
  target_type text not null check (target_type in ('image', 'staff', 'system')),
  target_id   text,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_action_idx on public.audit_logs (actor_id, action, created_at desc);

create or replace function public.prevent_audit_log_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Audit log entries are immutable.' using errcode = 'P0001';
end;
$$;

drop trigger if exists audit_logs_immutable on public.audit_logs;
create trigger audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function public.prevent_audit_log_changes();

-- ---------------------------------------------------------------------------
-- RLS helpers
-- ---------------------------------------------------------------------------
create or replace function public.current_staff_role()
returns public.staff_role
language sql
stable
security definer
set search_path = ''
as $$
  select s.role
  from public.staff_members s
  where s.user_id = (select auth.uid()) and s.is_active
$$;

revoke all on function public.current_staff_role() from public, anon;
grant execute on function public.current_staff_role() to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.staff_members  enable row level security;
alter table public.project_images enable row level security;
alter table public.audit_logs     enable row level security;

-- Defence in depth: clients never write directly.
revoke all on public.staff_members, public.project_images, public.audit_logs from anon;
revoke insert, update, delete, truncate on public.staff_members, public.project_images, public.audit_logs from authenticated;
grant select on public.staff_members, public.project_images, public.audit_logs to authenticated;

drop policy if exists "staff read own row or managers read all" on public.staff_members;
create policy "staff read own row or managers read all"
  on public.staff_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.current_staff_role()) in ('owner', 'administrator')
  );

drop policy if exists "active staff read project images" on public.project_images;
create policy "active staff read project images"
  on public.project_images for select to authenticated
  using ((select public.current_staff_role()) is not null);

drop policy if exists "active staff read audit logs" on public.audit_logs;
create policy "active staff read audit logs"
  on public.audit_logs for select to authenticated
  using ((select public.current_staff_role()) is not null);

-- ---------------------------------------------------------------------------
-- Public read API (visitors): safe columns only, published + live + object exists
-- ---------------------------------------------------------------------------
create or replace function public.list_published_project_images()
returns table (
  id                  uuid,
  title               text,
  description         text,
  alt_text            text,
  category            text,
  project_stage       text,
  public_storage_path text,
  width               integer,
  height              integer,
  sort_order          integer,
  is_featured         boolean,
  published_at        timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select i.id, i.title, i.description, i.alt_text, i.category, i.project_stage,
         i.public_storage_path, i.public_width, i.public_height, i.sort_order,
         i.is_featured, i.published_at
  from public.project_images i
  where i.status = 'published'
    and i.deleted_at is null
    and i.category in ('steel-lorry-bodies', 'aluminium-lorry-bodies', 'bathroom-doors')
    and i.public_storage_path is not null
    and not i.privacy_review_required
    and exists (
      select 1 from storage.objects o
      where o.bucket_id = 'project-media-public' and o.name = i.public_storage_path
    )
  order by i.category, i.sort_order, i.published_at
$$;

revoke all on function public.list_published_project_images() from public;
grant execute on function public.list_published_project_images() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- First-Owner bootstrap (run ONCE from the Supabase SQL editor; never exposed to clients)
--   select public.bootstrap_first_owner('owner@example.com');
-- The auth user must already exist (Dashboard → Authentication → Users → Invite user).
-- ---------------------------------------------------------------------------
create or replace function public.bootstrap_first_owner(p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if exists (select 1 from public.staff_members) then
    raise exception 'Bootstrap refused: staff accounts already exist.' using errcode = 'P0001';
  end if;

  select u.id into v_user_id from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_user_id is null then
    raise exception 'No Supabase Auth user found for %. Invite the user first.', p_email using errcode = 'P0001';
  end if;

  -- Bypass the "granted only by bootstrap" guard: this is a fresh INSERT, not an UPDATE.
  insert into public.staff_members (user_id, email, role, is_active, is_protected_owner)
  values (v_user_id, lower(trim(p_email)), 'owner', true, true);

  insert into public.audit_logs (actor_id, actor_email, action, target_type, target_id, metadata)
  values (v_user_id, lower(trim(p_email)), 'staff.bootstrap_owner', 'staff', v_user_id::text,
          jsonb_build_object('via', 'sql_editor'));

  return v_user_id;
end;
$$;

revoke all on function public.bootstrap_first_owner(text) from public, anon, authenticated;
