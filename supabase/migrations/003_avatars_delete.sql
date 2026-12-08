-- Run in SQL Editor AFTER 001 and 002.

-- 1) Deleting a batch must not be blocked by students placed in it (they just become unassigned)
alter table public.enrollments drop constraint if exists enrollments_batch_id_fkey;
alter table public.enrollments add constraint enrollments_batch_id_fkey
  foreign key (batch_id) references public.batches(id) on delete set null;

-- 2) Private bucket for student photos (max 2 MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "avatar upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar read own or staff" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
