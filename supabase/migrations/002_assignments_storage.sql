-- Run in SQL Editor AFTER 001_init.sql

-- private bucket for student submissions (max 4 MB, limited file types)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submissions', 'submissions', false, 4194304,
  array['application/pdf','application/zip','image/png','image/jpeg','text/plain',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

create policy "sub upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "sub update own" on storage.objects for update to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "sub read own or staff" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

-- tighten submissions: students cannot set grade/feedback, only submit to assignments they can see
drop policy if exists "subs insert own" on public.assignment_submissions;
create policy "subs insert own" on public.assignment_submissions for insert
  with check (student_id = auth.uid() and grade is null and feedback is null
              and exists (select 1 from public.assignments a where a.id = assignment_id));
create policy "subs update own ungraded" on public.assignment_submissions for update
  using (student_id = auth.uid() and grade is null)
  with check (student_id = auth.uid() and grade is null and feedback is null);
