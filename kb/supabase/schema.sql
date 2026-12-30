-- KB schema: invite-only auth, role-based article access via RLS.
-- Run in Supabase SQL editor on a NEW project for the KB.
-- Then: Authentication -> Providers -> Email -> disable "Allow new users to sign up"
-- (invite-only). Invite users from Authentication -> Users -> Invite.
-- Pierce sends initial login details via Vaultwarden Send himself.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'user' check (role in ('user', 'tech', 'admin')),
  created_at timestamptz not null default now()
);

create table public.articles (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title text not null,
  audience text not null check (audience in ('user', 'tech')),
  category text not null,
  safety text not null default 'green' check (safety in ('green', 'yellow', 'red')),
  summary text not null default '',
  body text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.articles enable row level security;

-- Helper: current user's role (security definer avoids RLS recursion)
create or replace function public.current_role()
returns text
language sql stable security definer set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'user');
$$;

-- Profiles: read your own; admins read/update all
create policy "read own profile" on public.profiles
  for select using (id = auth.uid() or public.current_role() = 'admin');
create policy "admin updates profiles" on public.profiles
  for update using (public.current_role() = 'admin');

-- Articles: signed-in users see user guides;
-- tech/admin also see tech runbooks. Anonymous sees nothing.
create policy "read articles by role" on public.articles
  for select using (
    published
    and auth.uid() is not null
    and (audience = 'user' or public.current_role() in ('tech', 'admin'))
  );
create policy "admin writes articles" on public.articles
  for all using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

-- Auto-create a profile (role 'user') when an invited user is created.
-- Promote techs/admins manually:
--   update public.profiles set role = 'tech'  where email = 'someone@example.com';
--   update public.profiles set role = 'admin' where email = 'you@example.com';
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
