# PROGRES — Migrasi Website RT/RW ke Supabase

Tanggal: 2026-12-11
Folder: `website-rt-palebon/`

## Status: TERSIMPAN LOKAL (belum push ke GitHub — git tidak tersedia di environment)

## Yang SUDAH dikerjakan

### 1. Database & Storage (Supabase)
- `supabase/schema.sql` — 15 tabel: `rt_users`, `rt_pengaturan`, `rt_pengurus`, `rt_kk`, `rt_anggota`, `rt_kas`, `rt_iuran`, `rt_mutasi`, `rt_info`, `rt_surat`, `rt_nomor_surat`, `rt_tuan_rumah`, `rt_bansos`, `rt_kegiatan`, fungsi RPC `buat_nomor_surat`
- Row Level Security (RLS) untuk semua tabel: publik (baca terbatas), auth (baca semua operasional), pengurus (tulis operasional), super_admin (akses penuh `rt_users` + semua tabel)
- Storage bucket `kegiatan` (public) dengan kebijakan baca publik & upload autentikasi
- Seed data: `rt_pengaturan` (RT 02 RW 08 Palebon), `rt_nomor_surat`

### 2. Backend Edge Function
- `supabase/functions/admin-users/index.ts` — aksi super_admin: buat akun pengurus, nonaktifkan/aktifkan, reset password (menggunakan Supabase service role)

### 3. Client & helper API
- `supabase.js` — inisialisasi Supabase client, `sbAuth` (login, TOTP enroll/challenge/verify, logout), `sbApi` (CRUD semua tabel, upload/unduh foto kegiatan ke storage)

### 4. Aplikasi (`app.js`) — rewrite total
- Ganti `localStorage` → Supabase (semua data di cloud)
- Autentikasi: email + kata sandi via Supabase Auth (gantikan PIN lokal)
- MFA TOTP (Google Authenticator): verifikasi wajib saat login bila terdaftar
- Role: `super_admin` | `pengurus`
- Halaman `/admin` (Super Admin): daftar pengurus, tombol Tambah Pengurus
- Menu pengurus dibatasi: `kegiatan`, `info`, `iuran`, `pengaturan`
- **Galeri Kegiatan**: halaman publik menampilkan foto; dashboard pengurus bisa tambah/unggah foto ke storage bucket `kegiatan`
- Halaman login, TOTP, ganti kata sandi pertama kali
- Semua menu dashboard (ringkas, warga, iuran, kas, info, surat, kegiatan, pengaturan) disesuaikan ke Supabase
- Kredit `@malikisaputra` tetap utuh di semua berkas

### 5. File pendukung
- `index.html` — tambah `<script>` supabase-js CDN + `supabase.js`; hapus `sinkron.js`
- `sw.js` — tambah `supabase.js` & `app.js` ke cache; bump versi `v7` → `v8`
- `manifest.webmanifest` — tidak diubah
- `README.md` — diupdate untuk arsitektur Supabase + langkah setup
- `AGENTS.md` — diupdate untuk arsitektur Supabase + aturan baru
- `tema.js`, `tema.css`, `style.css`, `data.js`, `ikon.svg`, `img/` — tidak diubah

## Yang BELUM selesai (untuk besok)

1. **Setup Supabase nyata**
   - Buat project di supabase.com
   - Jalankan `supabase/schema.sql` di SQL Editor
   - Buat user `admin@rt02rw08palebon.id` / `admin123` di Authentication
   - Insert ke `rt_users`: `username='admin'`, `role='super_admin'`, `must_change_password=true`
   - Isi `SUPABASE_URL` + `SUPABASE_ANON_KEY` di `supabase.js`
   - Aktifkan MFA TOTP di Authentication > Factors

2. **Fitur Super Admin `/admin` yang belum lengkap**
   - Daftar user lengkap (bukan hanya pengurus)
   - Nonaktifkan/aktifkan akun
   - Reset password via Edge Function `admin-users`
   - Mapping `rt_pengurus` ↔ `rt_users` (auth_id)

3. **Uji coba**
   - Login Super Admin & pengurus
   - TOTP verifikasi
   - Upload foto kegiatan
   - CRUD warga, iuran, kas, info
   - Responsif (1280px & ≤500px, terang & gelap)

4. **Push ke GitHub** (git belum tersedia di environment ini)

## Catatan lisensi
Template oleh Maliki Saputra (@malikisaputra). Lisensi Nonkomersial Maliki Studio — wajib kredit, dilarang dijual tanpa izin.
