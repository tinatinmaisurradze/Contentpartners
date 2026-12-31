-- Content Partners: run once in Supabase > SQL Editor.
-- Visitors can read the public site and write nothing. Only Ani and Megi can read or change anything else. Safe to run again.

create table if not exists public.owners (user_id uuid primary key references auth.users(id) on delete cascade);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1), name text not null default 'Content Partners',
  instagram text default 'https://www.instagram.com/contentpartners/', tiktok text default 'https://www.tiktok.com/@contentpartners',
  takes jsonb not null default '{"en":["","","",""],"ka":["","","",""]}'
);
-- which category is shown, in which order, and which project plays in the phone
alter table public.settings add column if not exists shelf jsonb not null default '[]';
insert into public.settings (id) values (1) on conflict do nothing;

create table if not exists public.projects (
  id text primary key, field text not null default 'other' check (field in ('dental','repair','restaurant','bar','cafe','cottage','beauty','other')),
  title text not null, title_ka text default '', story text default '', story_ka text default '',
  made text default '', made_ka text default '', link text default '',
  media jsonb not null default '[]', published boolean not null default true, position int not null default 0
);

-- crew holds who films, who edits, the edit deadline, apps, stage, costs, Ani's share in % and whether the client has paid
create table if not exists public.shoots (
  id text primary key, kind text not null check (kind in ('shoot','meeting')), field text not null default 'other' check (field in ('dental','repair','restaurant','bar','cafe','cottage','beauty','other')),
  title text not null default '', place text default '', city text default '', address text default '',
  date date not null, time text default '', end_time text default '', contact text default '',
  deal text not null default 'open' check (deal in ('paid','exchange','open')), value numeric not null default 0,
  status text not null default 'planned' check (status in ('planned','confirmed','done','cancelled')),
  shots jsonb not null default '[]', gear jsonb not null default '[]',
  deliver text default '', notes text default '', crew jsonb not null default '{}'
);

create table if not exists public.daysoff (id text primary key, date date not null unique);

create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.owners where user_id = auth.uid()) $$;

alter table public.owners enable row level security;
alter table public.settings enable row level security;
alter table public.projects enable row level security;
alter table public.shoots enable row level security;
alter table public.daysoff enable row level security;

revoke all on public.owners, public.settings, public.projects, public.shoots, public.daysoff from anon, authenticated;
grant select on public.settings, public.projects to anon, authenticated;
grant select, insert, update, delete on public.settings, public.projects, public.shoots, public.daysoff to authenticated;
grant execute on function public.is_owner() to anon, authenticated;

drop policy if exists "read settings" on public.settings;   create policy "read settings" on public.settings for select using (true);
drop policy if exists "owner settings" on public.settings;  create policy "owner settings" on public.settings for all to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "read projects" on public.projects;           create policy "read projects" on public.projects for select using (published or public.is_owner());
drop policy if exists "owner projects" on public.projects;          create policy "owner projects" on public.projects for all to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner shoots" on public.shoots;      create policy "owner shoots" on public.shoots for all to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner daysoff" on public.daysoff;    create policy "owner daysoff" on public.daysoff for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Photos and videos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/jpeg','video/mp4','video/webm','video/quicktime']) on conflict (id) do nothing;
drop policy if exists "owner media" on storage.objects;
create policy "owner media" on storage.objects for all to authenticated using (bucket_id = 'media' and public.is_owner()) with check (bucket_id = 'media' and public.is_owner());
