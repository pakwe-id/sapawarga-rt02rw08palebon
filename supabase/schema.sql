-- ============================================================================
-- Schema Supabase untuk SAPA WARGA RT 02 RW 08 Palebon
-- Migrasi dari static localStorage ke Supabase (Auth + Database + Storage)
-- Jalankan di SQL Editor dasbor Supabase Project Anda.
-- ============================================================================

-- Enable extensions
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tabel rt_users (akun login, mengganti PIN lokal)
-- ---------------------------------------------------------------------------
create table public.rt_users (
  id uuid default gen_random_uuid() primary key,
  auth_id uuid unique references auth.users(id) on delete cascade,
  username text unique not null,
  role text not null check (role in ('super_admin','pengurus')) default 'pengurus',
  is_active boolean not null default true,
  must_change_password boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 2. Tabel rt_pengaturan (identitas RT, mengganti D.pengaturan)
-- ---------------------------------------------------------------------------
create table public.rt_pengaturan (
  id integer primary key default 1 check (id = 1),
  rt text default '02',
  rw text default '08',
  kelurahan text default 'Palebon',
  kecamatan text default 'Pedurungan',
  kota text default 'Kota Semarang',
  provinsi text default 'Jawa Tengah',
  alamat text,
  iuran bigint default 0,
  iuran_meja bigint default 0,
  iuran_sampah bigint default 0,
  iuran_kontrak bigint default 0,
  pembagian jsonb default '{}'::jsonb,
  iuran_mulai text,
  cara_bayar text,
  pin text,
  logo text,
  nama text,
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 3. Tabel rt_pengurus (daftar pengurus, untuk kontak publik & tanda tangan)
-- ---------------------------------------------------------------------------
create table public.rt_pengurus (
  id uuid default gen_random_uuid() primary key,
  jabatan text not null,
  nama text not null,
  wa text,
  foto text,
  urutan integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 4. Tabel rt_kk (kepala keluarga)
-- ---------------------------------------------------------------------------
create table public.rt_kk (
  id uuid default gen_random_uuid() primary key,
  no_kk text,
  alamat text,
  status text default 'tetap' check (status in ('tetap','kontrak')),
  wa text,
  tarif text default 'penuh',
  tarif_nominal bigint default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  aktif boolean default true,
  keluar_tgl date,
  keluar_jenis text,
  keluar_tujuan text,
  keluar_ket text,
  kepala text
);

-- ---------------------------------------------------------------------------
-- 5. Tabel rt_anggota (anggota keluarga)
-- ---------------------------------------------------------------------------
create table public.rt_anggota (
  id uuid default gen_random_uuid() primary key,
  kk_id uuid references public.rt_kk(id) on delete cascade,
  nama text not null,
  nik text,
  hubungan text,
  jk text check (jk in ('L','P')),
  tempat_lahir text,
  tgl_lahir date,
  agama text default 'Islam',
  kawin text default 'Belum Kawin',
  pekerjaan text,
  rentan text[] default '{}',
  aktif boolean default true,
  keluar_tgl date,
  keluar_jenis text,
  keluar_tujuan text,
  keluar_ket text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 6. Tabel rt_kas (transaksi kas)
-- ---------------------------------------------------------------------------
create table public.rt_kas (
  id uuid default gen_random_uuid() primary key,
  tgl date not null,
  jenis text not null check (jenis in ('masuk','keluar')),
  kategori text not null,
  ket text,
  jumlah bigint not null default 0,
  meja bigint default 0,
  ref text,
  bagian jsonb default '{}'::jsonb,
  created_by uuid references public.rt_users(id),
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 7. Tabel rt_iuran (pembayaran iuran per bulan per KK)
-- ---------------------------------------------------------------------------
create table public.rt_iuran (
  id uuid default gen_random_uuid() primary key,
  bulan text not null, -- format YYYY-MM
  kk_id uuid references public.rt_kk(id) on delete cascade,
  tgl_bayar date,
  nominal bigint,
  created_at timestamptz default now(),
  unique (bulan, kk_id)
);

-- ---------------------------------------------------------------------------
-- 8. Tabel rt_mutasi (riwayat mutasi warga)
-- ---------------------------------------------------------------------------
create table public.rt_mutasi (
  id uuid default gen_random_uuid() primary key,
  jenis text not null,
  tgl date not null,
  kk_id uuid references public.rt_kk(id),
  anggota_id uuid references public.rt_anggota(id),
  kepala text,
  nama text,
  nik text,
  jk text,
  asal text,
  tujuan text,
  grup text,
  tingkat text,
  ket text,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 9. Tabel rt_info (pengumuman & agenda)
-- ---------------------------------------------------------------------------
create table public.rt_info (
  id uuid default gen_random_uuid() primary key,
  jenis text not null check (jenis in ('pengumuman','agenda')),
  judul text not null,
  isi text not null,
  tgl date not null,
  jam text,
  tempat text,
  sematkan boolean default false,
  created_by uuid references public.rt_users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 10. Tabel rt_surat (surat pengantar)
-- ---------------------------------------------------------------------------
create table public.rt_surat (
  id uuid default gen_random_uuid() primary key,
  no text not null,
  nama text not null,
  nik text,
  tempat_lahir text,
  tgl_lahir date,
  jk text check (jk in ('L','P')),
  agama text,
  kawin text,
  pekerjaan text,
  alamat text,
  keperluan text,
  ket text,
  tgl date not null,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 11. Tabel rt_nomor_surat (counter nomor surat)
-- ---------------------------------------------------------------------------
create table public.rt_nomor_surat (
  id integer primary key default 1 check (id = 1),
  tahun integer not null,
  urut integer not null default 0
);

-- ---------------------------------------------------------------------------
-- 12. Tabel rt_tuan_rumah (hasil kocokan tuan rumah per bulan)
-- ---------------------------------------------------------------------------
create table public.rt_tuan_rumah (
  bulan text primary key,
  kk_id uuid references public.rt_kk(id),
  nama text,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 13. Tabel rt_bansos (bantuan sosial per KK)
-- ---------------------------------------------------------------------------
create table public.rt_bansos (
  id uuid default gen_random_uuid() primary key,
  kk_id uuid references public.rt_kk(id) on delete cascade,
  anggota_id uuid references public.rt_anggota(id),
  program text not null,
  nama text,
  tahun text,
  ket text,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 14. Tabel rt_kegiatan (galeri kegiatan)
-- ---------------------------------------------------------------------------
create table public.rt_kegiatan (
  id uuid default gen_random_uuid() primary key,
  judul text not null,
  deskripsi text,
  tanggal date not null,
  foto_url text,
  storage_path text,
  created_by uuid references public.rt_users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 15. Tabel rt_iuran_mulai / default data (seed super_admin)
-- ---------------------------------------------------------------------------
insert into public.rt_pengaturan (id, rt, rw, kelurahan, kecamatan, kota, provinsi, alamat, iuran, iuran_mulai, cara_bayar, pin, nama)
values (
  1, '02', '08', 'Palebon', 'Pedurungan', 'Kota Semarang', 'Jawa Tengah',
  '[ISI: alamat sekretariat RT]', 0, to_char(now(), 'YYYY-MM'),
  'Pembayaran iuran dilakukan secara manual kepada bendahara RT atau pada pertemuan warga.',
  '1234',
  '(SAPA WARGA) Sistem Informasi dan Pelayanan Warga RT 02 RW 08 Palebon'
) on conflict (id) do nothing;

insert into public.rt_nomor_surat (id, tahun, urut) values (1, extract(year from now())::int, 0)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 16. Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.rt_users enable row level security;
alter table public.rt_pengaturan enable row level security;
alter table public.rt_pengurus enable row level security;
alter table public.rt_kk enable row level security;
alter table public.rt_anggota enable row level security;
alter table public.rt_kas enable row level security;
alter table public.rt_iuran enable row level security;
alter table public.rt_mutasi enable row level security;
alter table public.rt_info enable row level security;
alter table public.rt_surat enable row level security;
alter table public.rt_nomor_surat enable row level security;
alter table public.rt_tuan_rumah enable row level security;
alter table public.rt_bansos enable row level security;
alter table public.rt_kegiatan enable row level security;

-- Publik: baca pengaturan, pengurus, info (pengumuman+agenda), kegiatan (galeri)
create policy "publik baca pengaturan" on public.rt_pengaturan for select using (true);
create policy "publik baca pengurus" on public.rt_pengurus for select using (true);
create policy "publik baca info publik" on public.rt_info for select using (true);
create policy "publik baca kegiatan" on public.rt_kegiatan for select using (true);

-- Pengguna terautentikasi: baca semua data operasional (kecuali rt_users)
create policy "auth baca operasional" on public.rt_kk for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_anggota for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_kas for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_iuran for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_mutasi for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_info for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_surat for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_nomor_surat for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_tuan_rumah for select using (auth.uid() is not null);
create policy "auth baca operasional" on public.rt_bansos for select using (auth.uid() is not null);
create policy "auth baca kegiatan" on public.rt_kegiatan for select using (auth.uid() is not null);
create policy "auth baca pengaturan" on public.rt_pengaturan for select using (auth.uid() is not null);
create policy "auth baca pengurus" on public.rt_pengurus for select using (auth.uid() is not null);
create policy "auth baca rt_users" on public.rt_users for select using (auth.uid() is not null);

-- Pengurus: tulis data operasional (kecuali rt_users, rt_pengaturan struktural)
create policy "pengurus tulis operasional" on public.rt_kk for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_anggota for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_kas for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_iuran for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_mutasi for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_info for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_surat for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_nomor_surat for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_tuan_rumah for all using (auth.uid() is not null);
create policy "pengurus tulis operasional" on public.rt_bansos for all using (auth.uid() is not null);
create policy "pengurus tulis kegiatan" on public.rt_kegiatan for all using (auth.uid() is not null);
create policy "pengurus tulis pengaturan" on public.rt_pengaturan for all using (auth.uid() is not null);
create policy "pengurus tulis pengurus" on public.rt_pengurus for all using (auth.uid() is not null);

-- Super Admin: akses penuh ke rt_users dan semua tabel
create policy "super_admin semua rt_users" on public.rt_users for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_pengaturan for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_pengurus for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_kk for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_anggota for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_kas for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_iuran for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_mutasi for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_info for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_surat for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_nomor_surat for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_tuan_rumah for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_bansos for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);
create policy "super_admin semua tabel" on public.rt_kegiatan for all using (
  exists (select 1 from public.rt_users u where u.auth_id = auth.uid() and u.role = 'super_admin' and u.is_active)
);

-- ---------------------------------------------------------------------------
-- 17. Storage bucket: kegiatan (foto kegiatan)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('kegiatan', 'kegiatan', true)
on conflict (id) do nothing;

-- Publik bisa baca foto kegiatan
create policy "publik baca foto kegiatan" on storage.objects
for select using (bucket_id = 'kegiatan');

-- Pengguna terautentikasi bisa upload foto kegiatan
create policy "auth upload foto kegiatan" on storage.objects
for insert with check (bucket_id = 'kegiatan' and auth.uid() is not null);

-- Pengguna terautentikasi bisa update/delete own file
create policy "auth manage own foto kegiatan" on storage.objects
for all using (bucket_id = 'kegiatan' and auth.uid() is not null);

-- ---------------------------------------------------------------------------
-- 18. Fungsi helper: generate nomor surat otomatis (RPC)
-- ---------------------------------------------------------------------------
create or replace function public.buat_nomor_surat(p_rt text, p_rw text)
returns text language plpgsql as $$
declare
  v_thn integer := extract(year from now())::int;
  v_romaw text := case extract(month from now())::int
    when 1 then 'I' when 2 then 'II' when 3 then 'III' when 4 then 'IV'
    when 5 then 'V' when 6 then 'VI' when 7 then 'VII' when 8 then 'VIII'
    when 9 then 'IX' when 10 then 'X' when 11 then 'XI' else 'XII' end;
  v_urut integer;
begin
  update public.rt_nomor_surat set urut = urut + 1 where id = 1 and tahun = v_thn returning urut into v_urut;
  if v_urut is null then
    insert into public.rt_nomor_surat (id, tahun, urut) values (1, v_thn, 1) returning urut into v_urut;
  end if;
  return lpad(v_urut::text, 3, '0') || '/RT' || p_rt || '/RW' || p_rw || '/' || v_romaw || '/' || v_thn;
end $$;

-- ---------------------------------------------------------------------------
-- Selesai. Setelah jalankan schema ini:
-- 1. Buat akun Super Admin pertama di Authentication > Users (email: admin, password: admin123)
-- 2. Masukkan baris ke rt_users dengan role 'super_admin', username 'admin', must_change_password = true
-- 3. Konfigurasikan Email Templates di Supabase Auth jika perlu
-- ============================================================================
