-- DEVAURA CREATIVE : core schema + RLS + seed
-- Run in Supabase Dashboard > SQL Editor (once).

create extension if not exists pgcrypto;

-- ============ HELPERS ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('super_admin','admin','instructor','student')),
  full_name text, father_name text, email text, phone text, whatsapp text,
  city text, education text, avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce(public.my_role() in ('admin','super_admin'), false) $$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce(public.my_role() in ('admin','super_admin','instructor'), false) $$;

-- auto-create profile on signup (role is ALWAYS student)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, father_name, phone, whatsapp, city, education)
  values (new.id, new.email,
    new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'father_name',
    new.raw_user_meta_data->>'phone', new.raw_user_meta_data->>'whatsapp',
    new.raw_user_meta_data->>'city', new.raw_user_meta_data->>'education');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ COURSES ============
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  technologies text[] default '{}',
  learning_outcomes text[] default '{}',
  duration_months numeric(3,1) not null,
  original_fee integer not null check (original_fee >= 0),
  discount_percent integer not null default 40 check (discount_percent between 0 and 100),
  discounted_fee integer generated always as (original_fee * (100 - discount_percent) / 100) stored,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.course_levels (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  level text not null check (level in ('basic','intermediate','advanced')),
  unique (course_id, level)
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null, sort_order int not null default 0
);

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  name text not null,
  instructor_id uuid references public.profiles(id),
  start_date date, timing text,
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ ENROLLMENTS ============
create sequence public.application_seq start 1001;

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  ref_no text unique not null default ('DAC-' || nextval('public.application_seq')),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id),
  level text not null check (level in ('basic','intermediate','advanced')),
  batch_id uuid references public.batches(id),
  status text not null default 'application_submitted' check (status in
    ('inquiry','application_submitted','under_review','approved','rejected','fee_pending','enrolled','completed')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, course_id, level)
);

-- ============ LIVE CLASSES / ATTENDANCE ============
create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  topic text not null,
  starts_at timestamptz not null, ends_at timestamptz not null,
  platform text check (platform in ('zoom','google_meet')),
  meeting_url text, instructions text,
  status text not null default 'scheduled' check (status in ('scheduled','cancelled','rescheduled','completed')),
  created_at timestamptz not null default now()
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.class_sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('present','absent','late')),
  marked_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  unique (session_id, student_id)
);

-- ============ ASSIGNMENTS ============
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  title text not null, instructions text, due_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  file_path text, note text, feedback text, grade text,
  submitted_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

-- ============ PAYMENTS / CERTIFICATES ============
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  amount integer not null check (amount > 0),
  method text, reference text,
  paid_at timestamptz not null default now(),
  recorded_by uuid references public.profiles(id),
  receipt_no text unique not null default ('RCT-' || upper(substr(gen_random_uuid()::text,1,8)))
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_no text unique not null default ('DAC-CERT-' || upper(substr(gen_random_uuid()::text,1,8))),
  enrollment_id uuid unique not null references public.enrollments(id) on delete cascade,
  issued_at timestamptz not null default now(),
  issued_by uuid references public.profiles(id)
);

-- ============ COMMUNICATION / AUDIT ============
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade, -- null = everyone
  title text not null, body text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null, body text, is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null, entity text, entity_id text, details jsonb,
  created_at timestamptz not null default now()
);

-- ============ INDEXES ============
create index on public.enrollments (student_id);
create index on public.enrollments (status);
create index on public.batches (course_id);
create index on public.class_sessions (batch_id, starts_at);
create index on public.attendance (student_id);
create index on public.payments (enrollment_id);
create index on public.notifications (user_id, is_read);

-- ============ ROW LEVEL SECURITY ============
do $$ declare t text; begin
  foreach t in array array['profiles','courses','course_levels','course_modules','batches','enrollments',
    'class_sessions','attendance','assignments','assignment_submissions','payments','certificates',
    'announcements','notifications','audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop; end $$;

-- profiles: own row, staff read all; role can never be changed by the user
create policy "profiles read own/staff" on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy "profiles update own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and role = public.my_role());
create policy "profiles admin all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- public catalogue
create policy "courses public read" on public.courses for select using (is_active or public.is_staff());
create policy "courses admin write" on public.courses for all using (public.is_admin()) with check (public.is_admin());
create policy "levels public read" on public.course_levels for select using (true);
create policy "levels admin write" on public.course_levels for all using (public.is_admin()) with check (public.is_admin());
create policy "modules public read" on public.course_modules for select using (true);
create policy "modules admin write" on public.course_modules for all using (public.is_admin()) with check (public.is_admin());
create policy "batches read" on public.batches for select using (true);
create policy "batches admin write" on public.batches for all using (public.is_admin()) with check (public.is_admin());

-- enrollments: student creates own application only in initial status
create policy "enroll read own/staff" on public.enrollments for select using (student_id = auth.uid() or public.is_staff());
create policy "enroll insert own" on public.enrollments for insert
  with check (student_id = auth.uid() and status = 'application_submitted');
create policy "enroll admin write" on public.enrollments for all using (public.is_admin()) with check (public.is_admin());

-- class sessions: meeting links only for enrolled students of that batch
create policy "sessions read" on public.class_sessions for select using (
  public.is_staff() or exists (select 1 from public.enrollments e
    where e.batch_id = class_sessions.batch_id and e.student_id = auth.uid()
      and e.status in ('fee_pending','enrolled','completed')));
create policy "sessions staff write" on public.class_sessions for all using (public.is_staff()) with check (public.is_staff());

create policy "attendance read" on public.attendance for select using (student_id = auth.uid() or public.is_staff());
create policy "attendance staff write" on public.attendance for all using (public.is_staff()) with check (public.is_staff());

create policy "assignments read" on public.assignments for select using (
  public.is_staff() or exists (select 1 from public.enrollments e
    where e.batch_id = assignments.batch_id and e.student_id = auth.uid() and e.status in ('enrolled','completed')));
create policy "assignments staff write" on public.assignments for all using (public.is_staff()) with check (public.is_staff());

create policy "subs read" on public.assignment_submissions for select using (student_id = auth.uid() or public.is_staff());
create policy "subs insert own" on public.assignment_submissions for insert with check (student_id = auth.uid());
create policy "subs staff update" on public.assignment_submissions for update using (public.is_staff());

create policy "payments read" on public.payments for select using (
  public.is_staff() or exists (select 1 from public.enrollments e where e.id = payments.enrollment_id and e.student_id = auth.uid()));
create policy "payments admin write" on public.payments for all using (public.is_admin()) with check (public.is_admin());

create policy "certs read" on public.certificates for select using (
  public.is_staff() or exists (select 1 from public.enrollments e where e.id = certificates.enrollment_id and e.student_id = auth.uid()));
create policy "certs admin write" on public.certificates for all using (public.is_admin()) with check (public.is_admin());

create policy "announce read" on public.announcements for select using (auth.uid() is not null);
create policy "announce staff write" on public.announcements for all using (public.is_staff()) with check (public.is_staff());

create policy "notif read own" on public.notifications for select using (user_id = auth.uid());
create policy "notif mark read" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notif staff insert" on public.notifications for insert with check (public.is_staff());

create policy "audit staff read" on public.audit_logs for select using (public.is_admin());
create policy "audit staff insert" on public.audit_logs for insert with check (public.is_staff());

-- ============ PUBLIC CERTIFICATE VERIFICATION (no table exposure) ============
create or replace function public.verify_certificate(p_no text)
returns table (certificate_no text, student_name text, course_title text, level text, issued_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.certificate_no, p.full_name, co.title, e.level, c.issued_at
  from certificates c
  join enrollments e on e.id = c.enrollment_id
  join profiles p on p.id = e.student_id
  join courses co on co.id = e.course_id
  where c.certificate_no = upper(trim(p_no)) $$;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- ============ OUTSTANDING BALANCE VIEW ============
create or replace view public.enrollment_balances with (security_invoker = true) as
select e.id as enrollment_id, e.student_id, co.discounted_fee as total_fee,
       coalesce(sum(p.amount),0)::int as paid,
       (co.discounted_fee - coalesce(sum(p.amount),0))::int as outstanding
from enrollments e join courses co on co.id = e.course_id
left join payments p on p.enrollment_id = e.id
group by e.id, co.discounted_fee;

-- ============ SEED: 5 OFFICIAL COURSES (flat 40% off) ============
insert into public.courses (slug,title,description,technologies,duration_months,original_fee) values
 ('web-design','Web Design','Learn to design and build responsive websites.',array['HTML5','CSS3','JavaScript'],2,10000),
 ('frontend-development','Complete Frontend Development','Build modern interactive web apps.',array['HTML','CSS','JavaScript','React.js'],3,15000),
 ('full-stack-development','Complete Full-Stack Development','Frontend to backend, end to end.',array['HTML','CSS','JavaScript','React.js','Next.js','Node.js','MongoDB'],4,25000),
 ('ui-ux-design','UI/UX Design','Design products users love.',array['Figma','Wireframing','Prototyping','Design Systems','Responsive Design'],1.5,8000),
 ('ai-skills','AI Skills','Use AI tools to work faster.',array['AI Tools','Prompt Engineering','AI-assisted Productivity','AI Workflows','Automation'],1,6000);

insert into public.course_levels (course_id, level)
select c.id, l.level from public.courses c cross join (values ('basic'),('intermediate'),('advanced')) as l(level);

-- ============ MAKE YOURSELF ADMIN (run AFTER you sign up once) ============
-- update public.profiles set role = 'super_admin' where email = 'YOUR_EMAIL_HERE';
