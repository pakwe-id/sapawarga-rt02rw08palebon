-- kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE).
-- ============================================================================
-- Fix RLS publik untuk SAPA WARGA RT 02 RW 08 Palebon (Supabase)
-- Jalankan di SQL Editor jika tabel publik (rt_pengurus, rt_info, rt_kegiatan)
-- mengembalikan data kosong meski data sudah ada di Table Editor.
-- Aman dijalankan berulang kali (DROP POLICY IF EXISTS + CREATE POLICY).
-- ============================================================================

-- Pastikan RLS aktif pada tabel yang dibuka untuk publik
alter table public.rt_pengaturan enable row level security;
alter table public.rt_pengurus enable row level security;
alter table public.rt_info enable row level security;
alter table public.rt_kegiatan enable row level security;

-- Hapus lalu buat ulang kebijakan baca publik (anon/unauthenticated = using true)
drop policy if exists "publik baca pengaturan" on public.rt_pengaturan;
create policy "publik baca pengaturan" on public.rt_pengaturan
  for select using (true);

drop policy if exists "publik baca pengurus" on public.rt_pengurus;
create policy "publik baca pengurus" on public.rt_pengurus
  for select using (true);

drop policy if exists "publik baca info publik" on public.rt_info;
create policy "publik baca info publik" on public.rt_info
  for select using (true);

drop policy if exists "publik baca kegiatan" on public.rt_kegiatan;
create policy "publik baca kegiatan" on public.rt_kegiatan
  for select using (true);

-- Verifikasi: coba baca masing-masing tabel (harus mengembalikan baris, tidak error)
-- select count(*) from public.rt_pengurus;
-- select count(*) from public.rt_info;
-- select count(*) from public.rt_kegiatan;

-- ============================================================================
-- Setelah menjalankan ini di SQL Editor:
-- 1. Lakukan hard refresh di browser (Ctrl + F5 / Cmd + Shift + R)
-- 2. Pastikan Netlify telah mendeploy commit terbaru (cek di https://app.netlify.com)
-- 3. Buka https://rt02rw08palebon.netlify.app/ — konten publik seharusnya muncul
-- ============================================================================
