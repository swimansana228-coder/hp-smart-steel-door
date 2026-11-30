-- =============================================================================
-- H.P. Smart Steel Door — Admin CMS storage buckets and Storage RLS
--
--   project-media-private : originals, drafts, held-back and preview assets. Never public.
--   project-media-public  : optimised published WebP derivatives only. Public read.
--
-- Clients (anon / authenticated) can NEVER write to either bucket, and can never read the
-- private bucket. All writes use server-issued signed upload URLs or the service role after
-- the server has verified the staff member's session and role.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('project-media-private', 'project-media-private', false, 20971520,
     array['image/jpeg', 'image/png', 'image/webp']),
  ('project-media-public', 'project-media-public', true, 10485760,
     array['image/webp'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- RESTRICTIVE policies: these AND with any permissive policy, so a future permissive policy
-- (or a dashboard mistake) can never open these buckets to browsers.

drop policy if exists "cms buckets: no client inserts" on storage.objects;
create policy "cms buckets: no client inserts"
  on storage.objects as restrictive for insert to anon, authenticated
  with check (bucket_id not in ('project-media-private', 'project-media-public'));

drop policy if exists "cms buckets: no client updates" on storage.objects;
create policy "cms buckets: no client updates"
  on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id not in ('project-media-private', 'project-media-public'))
  with check (bucket_id not in ('project-media-private', 'project-media-public'));

drop policy if exists "cms buckets: no client deletes" on storage.objects;
create policy "cms buckets: no client deletes"
  on storage.objects as restrictive for delete to anon, authenticated
  using (bucket_id not in ('project-media-private', 'project-media-public'));

-- The private bucket is never readable or listable by clients (staff use short-lived signed URLs
-- created server-side). The public bucket is served through its public CDN URL, which does not
-- need a SELECT policy, so listing is also blocked.
drop policy if exists "cms buckets: no client reads" on storage.objects;
create policy "cms buckets: no client reads"
  on storage.objects as restrictive for select to anon, authenticated
  using (bucket_id not in ('project-media-private', 'project-media-public'));

-- The service role keeps access to the public listing function used by the migration verifier.
grant execute on function public.list_published_project_images() to service_role;
