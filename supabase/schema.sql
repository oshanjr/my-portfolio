-- Run this in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  description text not null check (char_length(description) between 1 and 1000),
  icon text not null default 'Terminal',
  tags text[] not null default '{}',
  class_name text not null default 'md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50',
  "order" integer not null default 0,
  image_url text,
  screenshots text[] not null default '{}',
  live_url text,
  created_at timestamptz not null default now()
);

-- 2. Releases table
create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  type text not null,
  genre text not null,
  date text not null,
  duration text not null,
  cover text not null,
  "order" integer not null default 0,
  soundcloud_url text,
  created_at timestamptz not null default now()
);

-- 3. Blogs table
create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 150),
  summary text not null,
  content text not null,
  date timestamptz not null default now(),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Enable Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.releases enable row level security;
alter table public.blogs enable row level security;

-- 5. Public read policies
drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  using (true);

drop policy if exists "Public can read releases" on public.releases;
create policy "Public can read releases"
  on public.releases for select
  using (true);

drop policy if exists "Public can read published blogs" on public.blogs;
create policy "Public can read published blogs"
  on public.blogs for select
  using (published = true or (auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

-- 6. Admin write policies (only oshanjayasri@gmail.com)
drop policy if exists "Admin can insert projects" on public.projects;
create policy "Admin can insert projects"
  on public.projects for insert
  with check ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can update projects" on public.projects;
create policy "Admin can update projects"
  on public.projects for update
  using ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
  on public.projects for delete
  using ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can insert releases" on public.releases;
create policy "Admin can insert releases"
  on public.releases for insert
  with check ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can update releases" on public.releases;
create policy "Admin can update releases"
  on public.releases for update
  using ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can delete releases" on public.releases;
create policy "Admin can delete releases"
  on public.releases for delete
  using ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can insert blogs" on public.blogs;
create policy "Admin can insert blogs"
  on public.blogs for insert
  with check ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can update blogs" on public.blogs;
create policy "Admin can update blogs"
  on public.blogs for update
  using ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');

drop policy if exists "Admin can delete blogs" on public.blogs;
create policy "Admin can delete blogs"
  on public.blogs for delete
  using ((auth.jwt() ->> 'email') = 'oshanjayasri@gmail.com');
