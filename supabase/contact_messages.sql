-- =============================================================================
-- Contact Messages Table & RLS Policies for Dr. Mohamed Bassem Dental Clinic
-- Run this script in Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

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

-- Allow any visitor to submit a contact message
drop policy if exists "Anyone can submit contact message" on public.contact_messages;
create policy "Anyone can submit contact message"
  on public.contact_messages for insert
  with check (
    char_length(trim(sender_name)) >= 2
    and char_length(trim(phone)) >= 8
    and char_length(trim(message)) >= 5
  );

-- Allow reading/updating/deleting contact messages for admin dashboard
-- (Tighten to public.is_staff() once Supabase Auth is enforced for admin login)
drop policy if exists "Allow read contact messages" on public.contact_messages;
create policy "Allow read contact messages"
  on public.contact_messages for select
  using (true);

drop policy if exists "Allow update contact messages" on public.contact_messages;
create policy "Allow update contact messages"
  on public.contact_messages for update
  using (true)
  with check (true);

drop policy if exists "Allow delete contact messages" on public.contact_messages;
create policy "Allow delete contact messages"
  on public.contact_messages for delete
  using (true);

-- Enable Realtime for instant admin notifications
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'contact_messages'
  ) then
    alter publication supabase_realtime add table public.contact_messages;
  end if;
end $$;
