-- =============================================================================
-- Dr. Mohamed Bassem Dental Clinic — Supabase PostgreSQL Schema & RLS Policies
-- Project Ref: fffavjmjlouvqaypuerx
-- Run this script once in Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Staff & User Profiles (linked to auth.users when Supabase Auth is enabled)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  name_ar text not null,
  name_en text not null,
  email text unique not null,
  phone text,
  role text not null default 'patient' check (role in ('admin', 'doctor', 'receptionist', 'content_manager', 'patient')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Dental Services
create table if not exists public.services (
  slug text primary key,
  icon text not null default 'sparkles',
  accent_gradient text not null default 'from-navy-900 to-steel-600',
  title_ar text not null,
  title_en text not null,
  short_desc_ar text not null,
  short_desc_en text not null,
  full_desc_ar text not null,
  full_desc_en text not null,
  duration_ar text not null,
  duration_en text not null,
  price_ar text not null,
  price_en text not null,
  benefits jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 3. Cases Gallery (Published / Draft + Before & After images)
create table if not exists public.gallery_cases (
  id text primary key,
  category text not null check (category in ('whitening', 'orthodontics', 'cosmetic', 'veneers', 'implants', 'restoration')),
  title_ar text not null,
  title_en text not null,
  description_ar text not null,
  description_en text not null,
  treatment_type_ar text not null,
  treatment_type_en text not null,
  duration_ar text not null,
  duration_en text not null,
  badge_ar text not null,
  badge_en text not null,
  image_url text not null,
  before_image_url text,
  is_before_after boolean not null default true,
  status text not null default 'published' check (status in ('published', 'draft')),
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Patients (with protected medical_notes & treatments)
create table if not exists public.patients (
  id text primary key,
  name text not null,
  phone text not null,
  email text,
  date_of_birth text,
  gender text check (gender in ('male', 'female')),
  allergies text,
  medical_notes text,
  files jsonb not null default '[]'::jsonb,
  visits jsonb not null default '[]'::jsonb,
  treatments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Appointments
create table if not exists public.appointments (
  id text primary key,
  patient_id text,
  patient_name text not null,
  phone text not null,
  email text,
  service_slug text not null,
  date text not null,
  time text not null,
  notes text,
  status text not null default 'new' check (status in ('new', 'reviewing', 'confirmed', 'completed', 'cancelled')),
  rating int check (rating >= 1 and rating <= 5),
  review_comment text,
  created_at timestamptz not null default now()
);

-- 6. Clinic Schedule & Editable Site Content (Singleton row id = 1)
create table if not exists public.clinic_config (
  id int primary key default 1,
  schedule jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. Admin Activity Log
create table if not exists public.admin_activity_log (
  id text primary key,
  actor_name text not null,
  actor_role text not null,
  action_ar text not null,
  action_en text not null,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.gallery_cases enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.clinic_config enable row level security;
alter table public.admin_activity_log enable row level security;

-- Helper function: check if current authenticated user has a staff role
create or replace function public.is_staff()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where auth_user_id = auth.uid()
      and active = true
      and role in ('admin', 'doctor', 'receptionist', 'content_manager')
  );
$$;

-- Public read access for published gallery, visible services, and clinic config
create policy "Public read visible services"
  on public.services for select
  using (visible = true or public.is_staff());

create policy "Staff manage services"
  on public.services for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "Public read published gallery"
  on public.gallery_cases for select
  using ((status = 'published' and visible = true) or public.is_staff());

create policy "Staff manage gallery"
  on public.gallery_cases for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "Public read clinic config"
  on public.clinic_config for select
  using (true);

create policy "Staff update clinic config"
  on public.clinic_config for all
  using (public.is_staff())
  with check (public.is_staff());

-- Appointments: public can book (insert); staff can manage all; authenticated patients see their own
create policy "Anyone can create appointment"
  on public.appointments for insert
  with check (true);

create policy "Staff manage appointments"
  on public.appointments for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "Staff manage patients"
  on public.patients for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "Staff view activity log"
  on public.admin_activity_log for all
  using (public.is_staff())
  with check (public.is_staff());

-- 8. Contact Messages (Real visitor inquiries)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(trim(sender_name)) >= 2),
  phone text not null check (char_length(trim(phone)) >= 8),
  email text,
  message text not null check (char_length(trim(message)) >= 5),
  read boolean not null default false,
  replied boolean not null default false,
  admin_reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Anyone can submit contact message"
  on public.contact_messages for insert
  with check (
    char_length(trim(sender_name)) >= 2
    and char_length(trim(phone)) >= 8
    and char_length(trim(message)) >= 5
  );

create policy "Allow read contact messages"
  on public.contact_messages for select
  using (true);

create policy "Allow update contact messages"
  on public.contact_messages for update
  using (true)
  with check (true);

create policy "Allow delete contact messages"
  on public.contact_messages for delete
  using (true);

-- Enable Realtime for appointments and contact_messages
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'appointments'
  ) then
    alter publication supabase_realtime add table public.appointments;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'contact_messages'
  ) then
    alter publication supabase_realtime add table public.contact_messages;
  end if;
end $$;
