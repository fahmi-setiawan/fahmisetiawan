-- Jalankan SQL ini di Supabase SQL Editor untuk membuat tabel penyimpanan data website bio
create table if not exists public.bio_site_state (
  id text primary key,
  bio_data jsonb not null default '{}'::jsonb,
  destinations jsonb not null default '[]'::jsonb,
  city_places jsonb not null default '{}'::jsonb,
  city_categories jsonb not null default '{}'::jsonb,
  manual_texts jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

alter table public.bio_site_state enable row level security;

-- Semua pengunjung boleh membaca (SELECT) data website bio
drop policy if exists "Public can read bio site state" on public.bio_site_state;
create policy "Public can read bio site state"
  on public.bio_site_state
  for select
  using (true);

-- PENTING: ganti UUID_DI_BAWAH dengan User UID akun admin Anda dari
-- Supabase Dashboard > Authentication > Users. Jangan gunakan email/password di kode frontend.
-- Kebijakan ini memastikan akun lain yang sekadar berhasil login tetap TIDAK dapat mengubah data.

drop policy if exists "Authenticated admin can insert bio site state" on public.bio_site_state;
drop policy if exists "Authenticated admin can update bio site state" on public.bio_site_state;
drop policy if exists "Authenticated admin can delete bio site state" on public.bio_site_state;
drop policy if exists "Only site owner can insert bio site state" on public.bio_site_state;
drop policy if exists "Only site owner can update bio site state" on public.bio_site_state;
drop policy if exists "Only site owner can delete bio site state" on public.bio_site_state;

create policy "Only site owner can insert bio site state"
  on public.bio_site_state for insert to authenticated
  with check (auth.uid() = 'UUID_DI_BAWAH'::uuid);

create policy "Only site owner can update bio site state"
  on public.bio_site_state for update to authenticated
  using (auth.uid() = 'UUID_DI_BAWAH'::uuid)
  with check (auth.uid() = 'UUID_DI_BAWAH'::uuid);

create policy "Only site owner can delete bio site state"
  on public.bio_site_state for delete to authenticated
  using (auth.uid() = 'UUID_DI_BAWAH'::uuid);

-- Baris awal default
insert into public.bio_site_state (id)
values ('main')
on conflict (id) do nothing;
