-- pgTAP security tests for the Admin CMS.
-- Run against a LOCAL or STAGING project:  npx supabase test db
-- (Never run against production: it creates and rolls back test users.)
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

-- Fixtures ---------------------------------------------------------------------------
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-4000-8000-000000000001', 'owner@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-000000000002', 'admin@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-000000000003', 'editor@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-000000000004', 'disabled@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-000000000005', 'stranger@test.local', 'authenticated', 'authenticated');

select public.bootstrap_first_owner('owner@test.local');
insert into public.staff_members (user_id, email, role, is_active) values
  ('00000000-0000-4000-8000-000000000002', 'admin@test.local', 'administrator', true),
  ('00000000-0000-4000-8000-000000000003', 'editor@test.local', 'editor', true),
  ('00000000-0000-4000-8000-000000000004', 'disabled@test.local', 'editor', false);

insert into public.project_images (id, title, alt_text, category, status, private_storage_path,
  public_storage_path, mime_type, file_size, width, height, public_width, public_height,
  content_hash, published_at)
values
  ('10000000-0000-4000-8000-000000000001', 'Published', 'alt', 'steel-lorry-bodies', 'published',
   'originals/a.jpg', 'published/a.webp', 'image/jpeg', 10, 100, 75, 100, 75, repeat('a', 64), now()),
  ('10000000-0000-4000-8000-000000000002', 'Draft', 'alt', 'bathroom-doors', 'draft',
   'originals/b.jpg', null, 'image/jpeg', 10, 100, 75, null, null, repeat('b', 64), null);

insert into storage.objects (bucket_id, name) values ('project-media-public', 'published/a.webp');

-- Constraints ------------------------------------------------------------------------
select throws_ok(
  $$ insert into public.project_images (title, alt_text, category, private_storage_path, mime_type,
       file_size, width, height, content_hash)
     values ('x', 'x', 'room-doors-windows', 'originals/x.jpg', 'image/jpeg', 1, 1, 1, repeat('c', 64)) $$,
  '23514', null, 'only the three approved public categories are accepted');

select throws_ok(
  $$ update public.project_images set status = 'published', published_at = now()
     where id = '10000000-0000-4000-8000-000000000002' $$,
  '23514', null, 'cannot publish without a public copy');

select throws_ok(
  $$ update public.project_images set privacy_review_required = true
     where id = '10000000-0000-4000-8000-000000000001' $$,
  '23514', null, 'privacy-held images cannot stay published');

select throws_ok(
  $$ insert into public.project_images (title, alt_text, private_storage_path, mime_type, file_size,
       width, height, content_hash) values ('dup', 'dup', 'originals/dup.jpg', 'image/jpeg', 1, 1, 1, repeat('a', 64)) $$,
  '23505', null, 'duplicate file content is rejected');

select throws_ok(
  $$ insert into public.project_images (title, alt_text, private_storage_path, mime_type, file_size,
       width, height, content_hash) values ('svg', 'svg', 'originals/x.svg', 'image/svg+xml', 1, 1, 1, repeat('d', 64)) $$,
  '23514', null, 'SVG MIME type is rejected');

-- Owner protection ---------------------------------------------------------------------
select throws_ok(
  $$ delete from public.staff_members where user_id = '00000000-0000-4000-8000-000000000001' $$,
  'P0001', null, 'protected Owner cannot be deleted');
select throws_ok(
  $$ update public.staff_members set role = 'editor' where user_id = '00000000-0000-4000-8000-000000000001' $$,
  'P0001', null, 'protected Owner cannot be downgraded');
select throws_ok(
  $$ update public.staff_members set is_protected_owner = true where user_id = '00000000-0000-4000-8000-000000000002' $$,
  'P0001', null, 'protected status cannot be granted by UPDATE');
select throws_ok($$ select public.bootstrap_first_owner('admin@test.local') $$,
  'P0001', null, 'bootstrap refuses when staff already exist');

-- Audit log immutability ---------------------------------------------------------------
insert into public.audit_logs (action, target_type) values ('image.test', 'system');
select throws_ok($$ delete from public.audit_logs $$, 'P0001', null, 'audit log cannot be deleted');

-- Anonymous visitor ----------------------------------------------------------------------
set local role anon;
select throws_ok($$ select * from public.project_images $$, '42501', null, 'anon cannot read project_images');
select throws_ok($$ select * from public.staff_members $$, '42501', null, 'anon cannot read staff_members');
select is((select count(*)::int from public.list_published_project_images()), 1,
  'anon sees only the published, live image through the RPC');
select is((select title from public.list_published_project_images() limit 1), 'Published',
  'the RPC never returns drafts');
select throws_ok($$ select public.bootstrap_first_owner('stranger@test.local') $$, '42501', null,
  'anon cannot call bootstrap');
reset role;

-- Authenticated stranger (no staff row) --------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000005","role":"authenticated"}';
select is((select count(*)::int from public.project_images), 0, 'non-staff accounts see no images');

-- Disabled staff ---------------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000004","role":"authenticated"}';
select is((select count(*)::int from public.project_images), 0, 'disabled staff lose access');

-- Editor -------------------------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000003","role":"authenticated"}';
select is((select count(*)::int from public.project_images), 2, 'active editor can read all CMS images');
select throws_ok($$ update public.project_images set title = 'hacked' $$, '42501', null,
  'editor cannot write directly (server actions only)');
select is((select count(*)::int from public.staff_members), 1, 'editor sees only their own staff row');
reset role;

select * from finish();
rollback;
