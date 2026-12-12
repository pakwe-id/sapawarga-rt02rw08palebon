-- kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE).
-- ============================================================================
-- Seed data awal untuk SAPA WARGA RT 02 RW 08 Palebon (Supabase)
-- Jalankan SETELAH supabase/schema.sql di SQL Editor dasbor Supabase.
-- Menggunakan ON CONFLICT DO NOTHING agar aman dijalankan berulang kali.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Seed rt_pengurus (kontak publik, ditampilkan di halaman publik)
-- ---------------------------------------------------------------------------
insert into public.rt_pengurus (id, jabatan, nama, wa, urutan) values
  ('11111111-1111-1111-1111-111111111101', 'Ketua RT', '[ISI: nama Ketua RT]', '', 1),
  ('11111111-1111-1111-1111-111111111102', 'Sekretaris', '[ISI: nama Sekretaris]', '', 2),
  ('11111111-1111-1111-1111-111111111103', 'Bendahara', '[ISI: nama Bendahara]', '', 3),
  ('11111111-1111-1111-1111-111111111104', 'Seksi Keamanan', '[ISI: nama Sie Keamanan]', '', 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Seed rt_info (pengumuman & agenda, ditampilkan di halaman publik)
-- ---------------------------------------------------------------------------
insert into public.rt_info (id, jenis, judul, isi, tgl, jam, tempat, sematkan, created_by) values
  ('22222222-2222-2222-2222-222222222201', 'pengumuman', 'Selamat Datang di SAPA WARGA RT 02 RW 08 Palebon',
   'Selamat datang di sistem informasi dan pelayanan warga RT 02 RW 08 Palebon. Melalui platform ini Anda dapat mengakses pengumuman, agenda kegiatan, kontak pengurus, serta layanan surat pengantar.',
   now()::date, null, null, true, null),
  ('22222222-2222-2222-2222-222222222202', 'agenda', 'Rapat Warga Bulanan',
   'Rapat warga rutin untuk membahas pembangunan, kebersihan lingkungan, dan program kerja RT 02 RW 08 Palebon.',
   (now() + interval '7 days')::date, '19:00', 'Balai RT', false, null)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Seed rt_kegiatan (galeri kegiatan, ditampilkan di halaman publik)
-- ---------------------------------------------------------------------------
insert into public.rt_kegiatan (id, judul, deskripsi, tanggal, foto_url, storage_path, created_by) values
  ('33333333-3333-3333-3333-333333333301', 'Bersih-Bersih Lingkungan',
   'Gotong royong membersihkan jalan, saluran air, dan titik sampah di lingkungan RT 02 RW 08 Palebon.',
   (now() - interval '10 days')::date, null, null, null),
  ('33333333-3333-3333-3333-333333333302', 'Saluran Bantuan Sosial (Bansos)',
   'Pencairan dan distriburan bantuan sosial untuk warga berhak di RW 08 Palebon.',
   (now() - interval '20 days')::date, null, null, null)
on conflict (id) do nothing;

-- ============================================================================
-- Selesai. Data di atas akan muncul di halaman publik:
--   - Pengumuman & Agenda (rt_info, jenis pengumuman/agenda)
--   - Galeri Kegiatan (rt_kegiatan)
--   - Kontak Pengurus (rt_pengurus)
-- Ubah placeholder [ISI: ...] dengan data asli melalui panel Pengurus.
-- ============================================================================
