/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* Supabase client & helper untuk SAPA WARGA RT 02 RW 08 Palebon.
   Isi SUPABASE_URL dan SUPABASE_ANON_KEY di bawah (dari dasbor Supabase > Settings > API).
   Aktifkan Google Authenticator / TOTP di Authentication > Factors. */

(function () {
  'use strict';

  // ==================== KONFIGURASI (GANTI dengan milik Anda) ====================
  var SUPABASE_URL = 'https://qkshlnqohcimrlohwsnl.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_JZW1Apjubc90_0iz9cVR2A_4HglDABN';
  var SUPABASE_FUNCTIONS_URL = SUPABASE_URL + '/functions/v1';
  var STORAGE_BUCKET = 'kegiatan';

  // Tandai apakah kredensial sudah diganti dari placeholder
  window.SUPABASE_CONFIGURED = !(SUPABASE_URL.indexOf('PROJECT_REF') >= 0 || SUPABASE_ANON_KEY === 'PUBLIC_ANON_KEY');

  // ==================== Inisialisasi client ====================
  var createClient = window.supabaseCreateClient || null;
  if (typeof window.supabase === 'object' && window.supabase && typeof window.supabase.createClient === 'function') {
    createClient = window.supabase.createClient;
  }
  if (createClient) {
    window.SB = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    window.SB = null;
    console.warn('supabase.js: @supabase/supabase-js belum tersedia sebagai global. Pastikan <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script> dimuat sebelum supabase.js.');
  }

  var SB = window.SB;

  // ==================== Auth helpers ====================
  window.sbAuth = {
    // Login dengan email + password. Setelah sukses, cek apakah MFA (TOTP) wajib.
    login: function (email, password) {
      return SB.auth.signInWithPassword({ email: email, password: password }).then(function (res) {
        var user = res.user;
        if (!user) throw new Error('Login gagal.');
        // Cek role & is_active di rt_users
        return sbApi.getUserProfile(user.id).then(function (prof) {
          if (!prof || !prof.is_active) {
            return SB.auth.signOut().then(function () { throw new Error('Akun tidak aktif atau belum diizinkan.'); });
          }
          return { user: user, profile: prof };
        });
      });
    },
    logout: function () { return SB.auth.signOut(); },
    getSession: function () { return SB.auth.getSession(); },
    onAuthStateChange: function (cb) { return SB.auth.onAuthStateChange(cb); },
    // Enroll TOTP (Google Authenticator) - dipakai saat setup MFA pertama kali
    enrollTotp: function () {
      return SB.auth.mfa.enroll({ factorType: 'totp', issuer: 'SAPA WARGA RT 02 RW 08' });
    },
    listFactors: function () { return SB.auth.mfa.listFactors(); },
    challengeTotp: function (factorId) { return SB.auth.mfa.challenge({ factorId: factorId }); },
    verifyTotp: function (factorId, challengeId, code) {
      return SB.auth.mfa.verify({ factorId: factorId, challengeId: challengeId, code: code });
    },
    // Challenge + verify dalam satu panggilan (untuk login dengan TOTP)
    verifyTotpLogin: function (factorId, code) {
      return SB.auth.mfa.challenge({ factorId: factorId }).then(function (ch) {
        return SB.auth.mfa.verify({ factorId: factorId, challengeId: ch.id, code: code });
      });
    }
  };

  // ==================== API helpers (REST via supabase-js) ====================
  window.sbApi = {
    // Ambil profil user dari rt_users (join auth)
    getUserProfile: function (authId) {
      return SB.from('rt_users').select('*').eq('auth_id', authId).single().then(function (r) {
        if (r.error && r.error.code !== 'PGRST116') throw r.error;
        return r.data || null;
      });
    },
    // Ambil daftar semua user (hanya super_admin via RLS)
    listUsers: function () {
      return SB.from('rt_users').select('*').order('created_at', { ascending: false });
    },
    updateUser: function (id, updates) {
      return SB.from('rt_users').update(updates).eq('auth_id', id);
    },
    disableUser: function (authId) {
      return SB.from('rt_users').update({ is_active: false }).eq('auth_id', authId);
    },
    enableUser: function (authId) {
      return SB.from('rt_users').update({ is_active: true }).eq('auth_id', authId);
    },
    // Panggil Edge Function admin-users untuk create/disable/reset (butuh service role lewat server)
    adminAction: function (action, payload) {
      var headers = { Authorization: 'Bearer ' + (SB.auth.getSession().data.session ? SB.auth.getSession().data.session.access_token : '') };
      return fetch(SUPABASE_FUNCTIONS_URL + '/admin-users', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
        body: JSON.stringify(Object.assign({ action: action }, payload || {}))
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j.error) throw new Error(j.error);
        return j;
      });
    },
    // ==================== Data operasional ====================
    from: function (table) { return SB.from(table); },
    // Pengaturan
    getPengaturan: function () {
      return SB.from('rt_pengaturan').select('*').eq('id', 1).single().then(function (r) { return r.data || null; });
    },
    savePengaturan: function (data) {
      return SB.from('rt_pengaturan').upsert(Object.assign({ id: 1 }, data));
    },
    // Pengurus (kontak publik)
    getPengurus: function () {
      return SB.from('rt_pengurus').select('*').order('urutan', { ascending: true });
    },
    savePengurus: function (rows) {
      return SB.from('rt_pengurus').upsert(rows);
    },
    deletePengurus: function (id) {
      return SB.from('rt_pengurus').delete().eq('id', id);
    },
    // KK
    getKK: function () { return SB.from('rt_kk').select('*').order('created_at', { ascending: true }); },
    saveKK: function (row) { return SB.from('rt_kk').upsert(row); },
    deleteKK: function (id) { return SB.from('rt_kk').delete().eq('id', id); },
    // Anggota
    getAnggota: function () { return SB.from('rt_anggota').select('*'); },
    saveAnggota: function (row) { return SB.from('rt_anggota').upsert(row); },
    deleteAnggota: function (id) { return SB.from('rt_anggota').delete().eq('id', id); },
    // Kas
    getKas: function () { return SB.from('rt_kas').select('*').order('tgl', { ascending: false }); },
    saveKas: function (row) { return SB.from('rt_kas').upsert(row); },
    deleteKas: function (id) { return SB.from('rt_kas').delete().eq('id', id); },
    // Iuran
    getIuran: function () { return SB.from('rt_iuran').select('*'); },
    saveIuran: function (row) { return SB.from('rt_iuran').upsert(row); },
    // Info (pengumuman & agenda)
    getInfo: function () { return SB.from('rt_info').select('*').order('tgl', { ascending: false }); },
    saveInfo: function (row) { return SB.from('rt_info').upsert(row); },
    deleteInfo: function (id) { return SB.from('rt_info').delete().eq('id', id); },
    // Surat
    getSurat: function () { return SB.from('rt_surat').select('*').order('tgl', { ascending: false }); },
    saveSurat: function (row) { return SB.from('rt_surat').upsert(row); },
    deleteSurat: function (id) { return SB.from('rt_surat').delete().eq('id', id); },
    nextNomorSurat: function (rt, rw) {
      return SB.rpc('buat_nomor_surat', { p_rt: rt, p_rw: rw });
    },
    // Mutasi
    getMutasi: function () { return SB.from('rt_mutasi').select('*').order('tgl', { ascending: false }); },
    saveMutasi: function (row) { return SB.from('rt_mutasi').upsert(row); },
    // Tuan rumah
    getTuanRumah: function () { return SB.from('rt_tuan_rumah').select('*'); },
    saveTuanRumah: function (row) { return SB.from('rt_tuan_rumah').upsert(row); },
    // Bansos
    getBansos: function () { return SB.from('rt_bansos').select('*'); },
    saveBansos: function (row) { return SB.from('rt_bansos').upsert(row); },
    // KEGIATAN (Galeri)
    getKegiatan: function () { return SB.from('rt_kegiatan').select('*').order('tanggal', { ascending: false }); },
    saveKegiatan: function (row) {
      if (row && row.id) return SB.from('rt_kegiatan').upsert(row);
      return SB.from('rt_kegiatan').insert(row);
    },
    deleteKegiatan: function (id) {
      return SB.from('rt_kegiatan').select('storage_path').eq('id', id).single().then(function (r) {
        var path = r.data && r.data.storage_path;
        var delDb = SB.from('rt_kegiatan').delete().eq('id', id);
        if (path) {
          return SB.storage.from(STORAGE_BUCKET).remove([path]).then(function () { return delDb; });
        }
        return delDb;
      });
    },
    // Storage: upload foto kegiatan
    uploadFoto: function (file, path) {
      return SB.storage.from(STORAGE_BUCKET).upload(path, file, { cacheControl: '3600', upsert: true });
    },
    getFotoUrl: function (path) {
      var d = SB.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      return d.data ? d.data.publicUrl : '';
    },
    deleteFoto: function (path) {
      return SB.storage.from(STORAGE_BUCKET).remove([path]);
    },
    // Utilitas
    handleErr: function (err, toastFn) {
      if (toastFn) toastFn((err && err.message) || 'Gagal:', 'bahaya');
      else console.error(err);
    }
  };

})();
