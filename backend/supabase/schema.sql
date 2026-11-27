-- ============================================================================
-- GO BEYOND — Normalized Supabase PostgreSQL Schema, Indexes & RLS Policies
-- Run this script in your Supabase Dashboard -> SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. CITIES TABLE
-- ============================================================================
create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  state text not null,
  country text not null default 'India',
  tagline text default '',
  description text not null,
  image_url text not null,
  latitude double precision,
  longitude double precision,
  best_season text default 'October – March',
  featured boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_cities_slug on public.cities (slug);
create index if not exists idx_cities_featured on public.cities (featured);

-- ============================================================================
-- 2. CATEGORIES TABLE
-- ============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null,
  icon text not null default 'Compass',
  accent_label text default 'Curated',
  cover_image text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories (slug);

-- ============================================================================
-- 3. DESTINATIONS TABLE
-- ============================================================================
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict on update cascade,
  category_id uuid not null references public.categories(id) on delete restrict on update cascade,
  name text not null,
  slug text unique not null,
  short_description text not null,
  full_description text not null,
  highlights text[] not null default '{}',
  address text not null,
  neighborhood text default '',
  latitude double precision not null,
  longitude double precision not null,
  cover_image text not null,
  gallery_images text[] not null default '{}',
  travel_tips text[] not null default '{}',
  best_time_to_visit text default 'Early Morning',
  ideal_duration text default '1.5 – 2 Hours',
  entry_fee text default 'Free Entry',
  opening_hours text default 'Sunrise – Sunset',
  is_featured boolean not null default false,
  is_hidden_gem boolean not null default true,
  is_unique_experience boolean not null default false,
  rating numeric(2,1) default 4.8,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_destinations_slug on public.destinations (slug);
create index if not exists idx_destinations_city_id on public.destinations (city_id);
create index if not exists idx_destinations_category_id on public.destinations (category_id);
create index if not exists idx_destinations_status on public.destinations (status);
create index if not exists idx_destinations_featured on public.destinations (is_featured) where status = 'published';
create index if not exists idx_destinations_created_at on public.destinations (created_at desc);

-- ============================================================================
-- 4. DESTINATION_NEARBY JUNCTION TABLE
-- ============================================================================
create table if not exists public.destination_nearby (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  nearby_destination_id uuid not null references public.destinations(id) on delete cascade,
  distance_description text not null default 'Short walk',
  created_at timestamptz not null default now(),
  constraint uq_destination_nearby unique (destination_id, nearby_destination_id),
  constraint chk_no_self_nearby check (destination_id <> nearby_destination_id)
);

create index if not exists idx_destination_nearby_dest_id on public.destination_nearby (destination_id);
create index if not exists idx_destination_nearby_near_id on public.destination_nearby (nearby_destination_id);

-- ============================================================================
-- 5. PROFILES TABLE (Linked to Supabase Auth Users)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);

-- Automatically create a profile row when a new Supabase Auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- 6. CONTACT & HIDDEN GEM SUBMISSIONS TABLE
-- ============================================================================
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  submission_type text not null default 'general' check (submission_type in ('general', 'suggest_gem')),
  name text not null,
  email text not null,
  city text default '',
  place_name text default '',
  category text default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'published')),
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_status_created on public.submissions (status, created_at desc);

-- ============================================================================
-- ADMIN HELPER FUNCTION (Non-recursive RLS check)
-- ============================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.cities enable row level security;
alter table public.categories enable row level security;
alter table public.destinations enable row level security;
alter table public.destination_nearby enable row level security;
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;

-- CITIES: Public read, Admin write
drop policy if exists "Public can read cities" on public.cities;
create policy "Public can read cities"
  on public.cities for select
  using (true);

drop policy if exists "Admins can insert cities" on public.cities;
create policy "Admins can insert cities"
  on public.cities for insert
  with check (public.is_admin());

drop policy if exists "Admins can update cities" on public.cities;
create policy "Admins can update cities"
  on public.cities for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete cities" on public.cities;
create policy "Admins can delete cities"
  on public.cities for delete
  using (public.is_admin());

-- CATEGORIES: Public read, Admin write
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- DESTINATIONS: Public reads only 'published'; Admins read/write all
drop policy if exists "Public can read published destinations" on public.destinations;
create policy "Public can read published destinations"
  on public.destinations for select
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins can insert destinations" on public.destinations;
create policy "Admins can insert destinations"
  on public.destinations for insert
  with check (public.is_admin());

drop policy if exists "Admins can update destinations" on public.destinations;
create policy "Admins can update destinations"
  on public.destinations for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete destinations" on public.destinations;
create policy "Admins can delete destinations"
  on public.destinations for delete
  using (public.is_admin());

-- DESTINATION_NEARBY: Public reads links between published destinations; Admins write
drop policy if exists "Public can read published nearby links" on public.destination_nearby;
create policy "Public can read published nearby links"
  on public.destination_nearby for select
  using (
    public.is_admin()
    or (
      exists (select 1 from public.destinations d1 where d1.id = destination_id and d1.status = 'published')
      and exists (select 1 from public.destinations d2 where d2.id = nearby_destination_id and d2.status = 'published')
    )
  );

drop policy if exists "Admins can manage nearby links" on public.destination_nearby;
create policy "Admins can manage nearby links"
  on public.destination_nearby for all
  using (public.is_admin())
  with check (public.is_admin());

-- PROFILES: Own profile read; Admin manages all; prevent role self-escalation
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- SUBMISSIONS: Anyone can submit contact/tips (always 'new'); only Admins can read/update
drop policy if exists "Public can insert submissions" on public.submissions;
create policy "Public can insert submissions"
  on public.submissions for insert
  with check (status = 'new');

drop policy if exists "Admins can read submissions" on public.submissions;
create policy "Admins can read submissions"
  on public.submissions for select
  using (public.is_admin());

drop policy if exists "Admins can update submissions" on public.submissions;
create policy "Admins can update submissions"
  on public.submissions for update
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 7. SUPABASE STORAGE BUCKET & POLICIES ('destination-photos')
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('destination-photos', 'destination-photos', true)
on conflict (id) do nothing;

drop policy if exists "Public can view destination photos" on storage.objects;
create policy "Public can view destination photos"
  on storage.objects for select
  using (bucket_id = 'destination-photos');

drop policy if exists "Admins can upload destination photos" on storage.objects;
create policy "Admins can upload destination photos"
  on storage.objects for insert
  with check (bucket_id = 'destination-photos' and public.is_admin());

drop policy if exists "Admins can update destination photos" on storage.objects;
create policy "Admins can update destination photos"
  on storage.objects for update
  using (bucket_id = 'destination-photos' and public.is_admin());

drop policy if exists "Admins can delete destination photos" on storage.objects;
create policy "Admins can delete destination photos"
  on storage.objects for delete
  using (bucket_id = 'destination-photos' and public.is_admin());
