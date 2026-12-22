-- ============================================================================
-- CafeLoop · 0006 · Storage bucket `cafe-assets`
-- Safe to re-run.
--
-- Bucket layout (enforced by the policies below):
--   cafe-assets/{cafe_id}/logo.png
--   cafe-assets/{cafe_id}/cover.jpg
--   cafe-assets/{cafe_id}/products/{product_id}.webp
--
-- Public read (bucket is public), writes only by members of the cafe whose
-- id is the first folder segment.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cafe-assets',
  'cafe-assets',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Anyone may read/list objects in the public bucket (needed for public menus).
drop policy if exists "cafe_assets_public_read" on storage.objects;
create policy "cafe_assets_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'cafe-assets');

-- Members (owner or staff) may upload into their own cafe's folder.
drop policy if exists "cafe_assets_member_insert" on storage.objects;
create policy "cafe_assets_member_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'cafe-assets'
    and public.is_cafe_member(public.try_uuid((storage.foldername(name))[1]))
  );

-- Members may replace/update objects in their own cafe's folder
-- (and cannot move an object into another cafe's folder).
drop policy if exists "cafe_assets_member_update" on storage.objects;
create policy "cafe_assets_member_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'cafe-assets'
    and public.is_cafe_member(public.try_uuid((storage.foldername(name))[1]))
  )
  with check (
    bucket_id = 'cafe-assets'
    and public.is_cafe_member(public.try_uuid((storage.foldername(name))[1]))
  );

-- Members may delete objects in their own cafe's folder.
drop policy if exists "cafe_assets_member_delete" on storage.objects;
create policy "cafe_assets_member_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'cafe-assets'
    and public.is_cafe_member(public.try_uuid((storage.foldername(name))[1]))
  );
