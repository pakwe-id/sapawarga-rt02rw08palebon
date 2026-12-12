/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* Website RT/RW — versi Supabase (Auth + Database + Storage). Data tidak lagi di localStorage, tapi di Supabase.
   Login: email + password (+ TOTP/Google Authenticator bila terdaftar). Role: super_admin | pengurus. */

/* ========== 1. Utilitas ========== */
(function () {
  'use strict';

  var DEMO = /[?&]demo\b/.test(location.search);
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var fmtRp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  function rp(n) { return fmtRp.format(n || 0).replace(/\s/g, ''); }
  function idBaru(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function bulanKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function geserBulan(k, n) { var p = k.split('-'); return (new Date(+p[0], +p[1] - 1 + n, 1)).getFullYear() + '-' + String((new Date(+p[0], +p[1] - 1 + n, 1)).getMonth() + 1).padStart(2, '0'); }
  function namaBulan(k, pendek) { var p = String(k || '').split('-'); if (p.length < 2) return '-'; var b = BULAN[+p[1] - 1]; return (pendek ? b.slice(0, 3) : b) + ' ' + p[0]; }
  function tglPanjang(s) { if (!s) return '-'; var d = new Date(s + 'T00:00'); if (isNaN(d)) return '-'; return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
  function tglHari(s) { var d = new Date(s + 'T00:00'); if (isNaN(d)) return '-'; return HARI[d.getDay()] + ', ' + tglPanjang(s); }
  var G = window.GAMBAR || {};
  function gbr(src, alt, kelas) { return src ? '<img class="' + (kelas || '') + '" src="' + e(src) + '" alt="' + e(alt || '') + '" loading="lazy" onerror="this.remove()">' : ''; }
  function inisial(n) { return String(n || '?').replace(/^(hj?\.|bpk\.|ibu)\s*/i, '').split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
  function waNomor(n) { n = String(n || '').replace(/\D/g, ''); if (n[0] === '0') n = '62' + n.slice(1); return n; }
  function waLink(nomor, teks) { return 'https://wa.me/' + waNomor(nomor) + '?text=' + encodeURIComponent(teks); }
  function hormat(a) { return (a && a.jk === 'P' ? 'Ibu ' : 'Bapak ') + a.nama; }
  function umur(t) { if (!t) return ''; var d = new Date(t), k = new Date(); var u = k.getFullYear() - d.getFullYear(); if (k < new Date(k.getFullYear(), d.getMonth(), d.getDate())) u--; return u; }

  var IKON = {
    rumah: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    ringkas: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    warga: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    iuran: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M7 15h3"/>',
    kas: '<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>',
    info: '<path d="M4 10v4a1 1 0 0 0 1 1h3l6 4V5L8 9H5a1 1 0 0 0-1 1z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
    surat: '<path d="M6 2.5h8l4 4V21.5H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
    atur: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>', kanan: '<path d="m9 18 6-6-6-6"/>', tutup: '<path d="M18 6 6 18M6 6l12 12"/>',
    cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', unduh: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>', unggah: '<path d="M12 21V9m-5 5 5-5 5 5M4 4h16"/>',
    kalender: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>', jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lokasi: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cetak: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>', bagikan: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    keluar: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', kunci: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    sunting: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', pin: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>', jiwa: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    dompet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.3"/>',
    kegiatan: '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/><path d="M12 10l3 3 5-5M16 18l-3-3-5 5"/>'
  };
  function ik(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || '') + '</svg>'; }
  function ikSafe(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || '') + '</svg>'; }

  // ========== 2. Auth & state ==========
  var App = {
    user: null,
    profile: null,
    role: null,
    loaded: false,
    totpPending: false,
    totpFactorId: null,
    totpChallengeId: null
  };

  function isLoggedIn() { return !!App.user && !!App.profile; }
  function isSuperAdmin() { return App.role === 'super_admin'; }
  function isPengurus() { return App.role === 'pengurus'; }

  function menuAllowed(menuId) {
    if (isSuperAdmin()) return true;
    if (isPengurus()) return ['kegiatan', 'info', 'iuran', 'pengaturan'].indexOf(menuId) >= 0;
    return false;
  }

  var MENU_ALL = [
    { id: 'ringkas', label: 'Ringkas', ikon: 'ringkas' },
    { id: 'warga', label: 'Warga', ikon: 'warga' },
    { id: 'iuran', label: 'Iuran', ikon: 'iuran' },
    { id: 'kas', label: 'Kas', ikon: 'kas' },
    { id: 'info', label: 'Pengumuman', ikon: 'info' },
    { id: 'surat', label: 'Surat', ikon: 'surat' },
    { id: 'kegiatan', label: 'Galeri', ikon: 'kegiatan' },
    { id: 'pengaturan', label: 'Pengaturan', ikon: 'atur' }
  ];
  var MENU_PENGURUS = MENU_ALL.filter(function (m) { return ['kegiatan', 'info', 'iuran', 'pengaturan'].indexOf(m.id) >= 0; });

  function toast(teks, jenis) {
    var t = document.createElement('div'); t.className = 'toast' + (jenis === 'bahaya' ? ' bahaya' : '');
    t.innerHTML = ikSafe(jenis === 'bahaya' ? 'tutup' : 'cek') + '<span>' + e(teks) + '</span>';
    if (jenis === 'bahaya') t.style.background = 'var(--bahaya)';
    $('#toast').appendChild(t);
    setTimeout(function () { t.classList.add('pergi'); setTimeout(function () { t.remove(); }, 260); }, 2800);
  }

  function konfirmasi(judul, isi, tombol, ok) {
    modal('<div class="modal-kepala"><h2 id="modalJudul">' + e(judul) + '</h2></div><p style="margin:0;color:var(--redup)">' + e(isi) + '</p><div class="modal-kaki"><button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-hapus" data-ya>' + e(tombol) + '</button></div>', function (m) {
      $('[data-ya]', m).addEventListener('click', function () { tutupModal(ok); });
    });
  }

  // ========== 3. Auth ==========
  function initAuth() {
    if (!window.SB) { toast('Supabase client belum siap. Periksa supabase.js.', 'bahaya'); return; }
    window.SB.auth.onAuthStateChange(function (ev, session) {
      if (ev === 'SIGNED_IN' && session && session.user) {
        loadProfile(session.user.id).then(function (prof) {
          if (!prof || !prof.is_active) {
            window.SB.auth.signOut().then(function () { location.hash = '#/'; toast('Akun tidak aktif.', 'bahaya'); });
            return;
          }
          App.user = session.user;
          App.profile = prof;
          App.role = prof.role;
          App.loaded = true;
          // Cek MFA TOTP
          window.SB.auth.mfa.list().then(function (r) {
            var factors = (r.data && r.data.factors) || [];
            var totp = factors.filter(function (f) { return f.factorType === 'totp'; })[0];
            if (totp) {
              App.totpPending = true;
              App.totpFactorId = totp.id;
              location.hash = '#/totp';
            } else {
              App.totpPending = false;
              goToHash();
            }
          }).catch(function () { goToHash(); });
        }).catch(function () { toast('Gagal memuat profil.', 'bahaya'); });
      } else if (ev === 'SIGNED_OUT') {
        App.user = null; App.profile = null; App.role = null; App.loaded = false;
        App.totpPending = false;
        location.hash = '#/';
      }
    });
  }

  function loadProfile(authId) {
    return window.SB.from('rt_users').select('*').eq('auth_id', authId).single().then(function (r) {
      if (r.error && r.error.code !== 'PGRST116') throw r.error;
      return r.data || null;
    });
  }

  function doLogin(email, password) {
    return window.SB.auth.signInWithPassword({ email: email, password: password }).then(function (res) {
      if (!res.user) throw new Error('Login gagal.');
      return loadProfile(res.user.id).then(function (prof) {
        if (!prof || !prof.is_active) {
          return window.SB.auth.signOut().then(function () { throw new Error('Akun tidak aktif atau belum diizinkan.'); });
        }
        App.user = res.user; App.profile = prof; App.role = prof.role; App.loaded = true;
        if (prof.must_change_password) {
          location.hash = '#/ganti-password';
          return;
        }
        return window.SB.auth.mfa.list().then(function (r) {
          var factors = (r.data && r.data.factors) || [];
          var totp = factors.filter(function (f) { return f.factorType === 'totp'; })[0];
          if (totp) {
            App.totpPending = true; App.totpFactorId = totp.id;
            location.hash = '#/totp';
          } else {
            App.totpPending = false;
            goToHash();
          }
        });
      });
    });
  }

  function doLogout() {
    return window.SB.auth.signOut().then(function () { location.hash = '#/'; });
  }

  function goToHash() {
    var h = location.hash.replace(/^#\/?/, '');
    if (!App.loaded || App.totpPending) { location.hash = '#/'; return; }
    if (h === '' || h === '/') { render(); return; }
    if (h === 'totp' || h === 'ganti-password' || h === 'login') { render(); return; }
    render();
  }

  // ========== 4. Data loaders (Supabase) ==========
  var Cache = { pengaturan: null, pengurus: [], kk: [], anggota: [], kas: [], iuran: [], info: [], surat: [], kegiatan: [], mutasi: [], tuanRumah: {}, bansos: [], users: [] };
  var HAL = {};

  function muatPengaturan() {
    return window.SB.from('rt_pengaturan').select('*').eq('id', 1).single().then(function (r) {
      Cache.pengaturan = r.data || null;
      return Cache.pengaturan;
    });
  }
  function muatPengurus() {
    return window.SB.from('rt_pengurus').select('*').order('urutan', { ascending: true }).then(function (r) {
      Cache.pengurus = r.data || []; return Cache.pengurus;
    });
  }
  function muatKK() {
    return window.SB.from('rt_kk').select('*').order('created_at', { ascending: true }).then(function (r) {
      Cache.kk = r.data || []; return Cache.kk;
    });
  }
  function muatAnggota() {
    return window.SB.from('rt_anggota').select('*').then(function (r) {
      Cache.anggota = r.data || []; return Cache.anggota;
    });
  }
  function muatKas() {
    return window.SB.from('rt_kas').select('*').order('tgl', { ascending: false }).then(function (r) {
      Cache.kas = r.data || []; return Cache.kas;
    });
  }
  function muatIuran() {
    return window.SB.from('rt_iuran').select('*').then(function (r) { Cache.iuran = r.data || []; return Cache.iuran; });
  }
  function muatInfo() {
    return window.SB.from('rt_info').select('*').order('tgl', { ascending: false }).then(function (r) { Cache.info = r.data || []; return Cache.info; });
  }
  function muatSurat() {
    return window.SB.from('rt_surat').select('*').order('tgl', { ascending: false }).then(function (r) { Cache.surat = r.data || []; return Cache.surat; });
  }
  function muatKegiatan() {
    return window.SB.from('rt_kegiatan').select('*').order('tanggal', { ascending: false }).then(function (r) { Cache.kegiatan = r.data || []; return Cache.kegiatan; });
  }
  function muatMutasi() {
    return window.SB.from('rt_mutasi').select('*').order('tgl', { ascending: false }).then(function (r) { Cache.mutasi = r.data || []; return Cache.mutasi; });
  }

  function cariKK(id) { return Cache.kk.filter(function (k) { return k.id === id; })[0]; }
  function anggotaKK(kkId) { return Cache.anggota.filter(function (a) { return a.kk_id === kkId && a.aktif !== false; }); }
  function kkAktif() { return Cache.kk.filter(function (k) { return k.aktif !== false; }); }
  function jiwaTotal() { return kkAktif().reduce(function (s, k) { return s + anggotaKK(k.id).length; }, 0); }

  // Iuran helpers
  function sudahBayar(bulan, kkId) { return !!(Cache.iuran.filter(function (x) { return x.bulan === bulan && x.kk_id === kkId; }).length); }
  function tunggakan(kk) {
    var awal = kk.created_at ? String(kk.created_at).slice(0, 7) : '';
    var tagihan = [];
    var b = Cache.pengaturan && Cache.pengaturan.iuran_mulai ? Cache.pengaturan.iuran_mulai : bulanKey();
    var kini = bulanKey(); var aman = 0;
    while (b <= kini && aman++ < 120) { if (b >= awal && !sudahBayar(b, kk.id)) tagihan.push(b); b = geserBulan(b, 1); }
    return tagihan;
  }
  function nominalKK(k) {
    var p = Cache.pengaturan || {}, t = k.tarif || 'penuh';
    return t === 'penuh' ? (Number(p.iuran) || 0) : t === 'sampah' ? (Number(p.iuran_sampah) || 0) : t === 'kontrak' ? (Number(p.iuran_kontrak) || Number(p.iuran) || 0) : t === 'manual' ? (Number(k.tarif_nominal) || 0) : 0;
  }
  function saldo() { return Cache.kas.reduce(function (s, x) { return s + (x.jenis === 'masuk' ? 1 : -1) * Number(x.jumlah || 0); }, 0); }

  // ========== 5. UI helpers ==========
  function kepalaHal(judul, sub, aksi) { return '<div class="kepala-hal"><div><h1>' + e(judul) + '</h1>' + (sub ? '<p>' + e(sub) + '</p>' : '') + '</div>' + (aksi ? '<div class="baris-aksi">' + aksi + '</div>' : '') + '</div>'; }
  function kosong(teks, ikon) { return '<div class="kosong">' + ikSafe(ikon || 'cari') + '<p>' + e(teks) + '</p></div>'; }

  var modalEl = $('#modal'), fokusSebelum = null;
  function modal(html, pasang) {
    var buka = function () {
      fokusSebelum = document.activeElement;
      $('#modalIsi').innerHTML = html;
      modalEl.classList.remove('tutup');
      if (!modalEl.open) modalEl.showModal();
      $$('[data-tutup]', modalEl).forEach(function (b) { b.addEventListener('click', function () { tutupModal(); }); });
      if (pasang) pasang(modalEl);
    };
    if (modalEl.open) tutupModal(buka); else buka();
  }
  function tutupModal(lalu) {
    if (!modalEl.open) { if (lalu) lalu(); return; }
    var selesai = function () { modalEl.classList.remove('tutup'); modalEl.close(); if (fokusSebelum && document.contains(fokusSebelum) && !lalu) fokusSebelum.focus(); if (lalu) lalu(); };
    modalEl.classList.add('tutup'); setTimeout(selesai, 200);
  }
  modalEl.addEventListener('cancel', function (ev) { ev.preventDefault(); tutupModal(); });

  function salin(teks, pesan) {
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(teks).then(function () { toast(pesan); }); return; }
    var a = document.createElement('textarea'); a.value = teks; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); toast(pesan); } catch (x) { toast('Gagal menyalin', 'bahaya'); }
    a.remove();
  }

  // ========== 6. Router ==========
  function rute() {
    var h = location.hash.replace(/^#\/?/, '');
    var bag = h.split('/');
    if (bag[0] === '') return { hal: 'publik' };
    if (bag[0] === 'login') return { hal: 'login' };
    if (bag[0] === 'totp') return { hal: 'totp' };
    if (bag[0] === 'ganti-password') return { hal: 'ganti-password' };
    if (bag[0] === 'admin') return { hal: 'admin' };
    if (bag[0] === 'panel') {
      var id = bag[1] || 'ringkas';
      if (!MENU_ALL.some(function (m) { return m.id === id; })) id = 'ringkas';
      return { hal: id, arg: bag[2] };
    }
    return { hal: 'publik' };
  }
  function pergi(h) { if (location.hash === h) render(); else location.hash = h; }

  function render() {
    var r = rute();
    var isPanel = r.hal !== 'publik' && r.hal !== 'login' && r.hal !== 'totp' && r.hal !== 'ganti-password';
    if (isPanel && !App.loaded) { location.hash = '#/'; return; }
    if (r.hal === 'totp' && !App.totpPending) { location.hash = '#/panel/ringkas'; return; }
    if (r.hal === 'admin' && !isSuperAdmin()) { location.hash = '#/panel/ringkas'; toast('Hanya Super Admin.', 'bahaya'); return; }
    if (r.hal.indexOf('panel') === 0 && !menuAllowed(r.hal.split('/')[1])) { location.hash = '#/panel/ringkas'; toast('Akses ditolak untuk role Anda.', 'bahaya'); return; }

    document.body.classList.toggle('panel', isPanel);
    var bp = $('#btnPanel');
    if (bp) {
      if (isPanel) { bp.innerHTML = ikSafe('keluar') + '<span>Keluar</span>'; bp.setAttribute('aria-label', 'Keluar'); }
      else { bp.innerHTML = ikSafe('masuk') + '<span>Masuk</span>'; bp.setAttribute('aria-label', 'Masuk'); }
    }
    $('#btnAtur').hidden = !isPanel;
    var isi = $('#isi');
    if (r.hal === 'login') { isi.innerHTML = halLogin(); pasangLogin(); return; }
    if (r.hal === 'totp') { isi.innerHTML = halTotp(); pasangTotp(); return; }
    if (r.hal === 'ganti-password') { isi.innerHTML = halGantiPassword(); pasangGantiPassword(); return; }
    if (r.hal === 'admin') { isi.innerHTML = '<div class="halaman">' + HAL.admin() + '</div>'; HAL.adminPasca && HAL.adminPasca(); return; }
    if (r.hal === 'publik') { isi.innerHTML = '<div class="halaman">' + halPublik() + '</div>'; return; }
    var panelMenu = MENU_ALL.filter(function (m) { return m.id === r.hal; })[0];
    isi.innerHTML = '<div class="halaman">' + (HAL[r.hal] ? HAL[r.hal](r.arg) : '<div class="kosong">' + ikSafe('info') + '<p>Halaman belum tersedia.</p></div>') + '</div>';
    if (HAL[r.hal + 'Pasca']) HAL[r.hal + 'Pasca'](r.arg);
    if (isPanel) gambarNav(r.hal);
  }
  function gambarNav(aktif) {
    var daftar = isSuperAdmin() ? MENU_ALL : MENU_PENGURUS;
    var html = daftar.map(function (m) {
      return '<a class="nav-item' + (m.id === aktif ? ' aria-current="page"' : '') + '" href="#/panel/' + m.id + '">' + ikSafe(m.ikon) + '<span>' + e(m.label) + '</span></a>';
    }).join('');
    $('#navSamping').innerHTML = html;
    $('#navBawah').innerHTML = html;
  }

  // ========== 7. Halaman publik ==========
  function halPublik() {
    var p = Cache.pengaturan || {};
    var peng = Cache.info.filter(function (i) { return i.jenis === 'pengumuman'; }).sort(function (a, b) { return (b.sematkan ? 1 : 0) - (a.sematkan ? 1 : 0) || (b.tgl || '').localeCompare(a.tgl || ''); });
    var ag = Cache.info.filter(function (i) { return i.jenis === 'agenda' && i.tgl >= hariIni(); }).sort(function (a, b) { return (a.tgl + (a.jam || '')).localeCompare(b.tgl + (b.jam || '')); });
    var dekat = ag[0];
    var mundur = '';
    if (dekat) { var sel = Math.round((new Date(dekat.tgl + 'T00:00') - new Date(hariIni() + 'T00:00')) / 864e5); mundur = '<div class="hitung-mundur"><span class="titik"></span><b>' + (sel === 0 ? 'Hari ini' : sel === 1 ? 'Besok' : sel + ' hari lagi') + '</b>' + e(dekat.judul) + '</div>'; }
    var sek = Cache.pengurus.filter(function (x) { return /sekretaris/i.test(x.jabatan) && x.wa; })[0] || Cache.pengurus.filter(function (x) { return x.wa; })[0];
    var langkah = [
      { w: 'hijau', ik: 'info', j: 'Baca kabar terbaru', d: peng.length + ' pengumuman di papan warga', a: '#pengumuman', t: 'Buka papan' },
      { w: 'kuning', ik: 'kalender', j: 'Ikut kegiatan', d: ag.length ? ag.length + ' agenda menunggu kehadiran Anda' : 'Belum ada agenda baru', a: '#agenda', t: 'Lihat agenda' },
      { w: 'ungu', ik: 'surat', j: 'Urus surat pengantar', d: 'Kirim nama & keperluan ke Sekretaris', a: sek ? waLink(sek.wa, 'Assalamualaikum ' + (sek.jabatan || '') + ' ' + ('RT ' + p.rt + ' RW ' + p.rw) + ', saya ingin minta surat pengantar untuk keperluan: ') : '#kontak', t: 'Minta via WA', luar: !!sek },
      { w: 'oranye', ik: 'iuran', j: 'Bayar iuran bulanan', d: 'Dibayar langsung ke bendahara RT atau pada pertemuan warga', a: '#kontak', t: 'Hubungi Bendahara' }
    ];
    var kegiatanHtml = '';
    if (Cache.kegiatan.length) {
      kegiatanHtml = '<section aria-labelledby="galeriKegiatan"><div class="judul-baris"><h2 id="galeriKegiatan">Galeri Kegiatan</h2><span class="judul-sub">' + Cache.kegiatan.length + ' foto</span></div><div class="galeri stagger">' + Cache.kegiatan.map(function (g) {
        var img = g.foto_url ? '<img src="' + e(g.foto_url) + '" alt="' + e(g.judul) + '">' : '<div style="width:100%;height:0;padding-bottom:75%;background:var(--permukaan-2);display:flex;align-items:center;justify-content:center;color:var(--redup);font-size:12px">Tanpa foto</div>';
        return '<figure class="galeri-item">' + img + '<figcaption><b>' + e(g.judul) + '</b><br><small style="color:var(--redup)">' + tglPanjang(g.tanggal) + '</small></figcaption></figure>';
      }).join('') + '</div></section>';
    }
    return '<section class="pahlawan">' +
      '<div class="pahlawan-teks"><small>' + e('RT ' + p.rt + ' / RW ' + p.rw) + ' · Kel. ' + e(p.kelurahan) + '</small>' +
      '<h1>Lingkungan yang guyub dimulai dari <em>satu sapaan.</em></h1>' +
      '<p>Melalui SAPA WARGA, akses pengumuman, jadwal kegiatan, dan kontak pengurus RT ' + e(p.rt) + ' RW ' + e(p.rw) + ' ' + e(p.kelurahan) + ' menjadi lebih mudah dan cepat.</p>' + mundur +
      '<div class="baris-aksi"><a class="btn" href="#pengumuman">' + ikSafe('info') + 'Lihat pengumuman</a><a class="btn btn-garis" href="#kontak">' + ikSafe('wa') + 'Kontak pengurus</a></div></div>' +
      '<div class="pahlawan-gambar">' + (G.hero ? '<img class="hero-foto" src="' + e(G.hero) + '" alt="Foto lingkungan" onerror="this.outerHTML=\'<div class=\\\"ilustrasi-placeholder\\\">Ilustrasi lingkungan</div>\'">' : '<div class="ilustrasi-placeholder" style="width:100%;height:300px;background:var(--aksen-latar);border-radius:var(--tema-radius);display:flex;align-items:center;justify-content:center;color:var(--aksen-teks);font-weight:700">Ilustrasi lingkungan</div>') + '</div></section>' +
      '<section class="langkah-wadah" aria-labelledby="judulLangkah"><div class="judul-baris"><h2 id="judulLangkah">Yang bisa Anda lakukan</h2><span class="judul-sub">4 hal penting untuk warga</span></div>' +
      '<ol class="langkah-grid stagger">' + langkah.map(function (l, i) {
        return '<li class="langkah p-' + l.w + '"><span class="langkah-no">0' + (i + 1) + '</span><span class="langkah-ikon">' + ikSafe(l.ik) + '</span><h3>' + l.j + '</h3><p>' + l.d + '</p>' +
          '<a class="langkah-cta" href="' + l.a + '"' + (l.luar ? ' target="_blank" rel="noopener"' : '') + '>' + l.t + ikSafe('kanan') + '</a></li>';
      }).join('') + '</ol></section>' +
      '<div class="publik-grid">' +
      '<section aria-labelledby="pengumuman"><div class="judul-baris"><h2 id="pengumuman">Papan pengumuman</h2><span class="judul-sub">' + peng.length + ' kabar</span></div><div class="tumpuk stagger">' + (peng.length ? peng.map(function (i) {
        var d = new Date(i.tgl + 'T00:00');
        return '<article class="kartu info-kartu' + (i.sematkan ? ' sematan' : '') + '"><div class="tgl-blok" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()].slice(0, 3) + '</small></div>' +
          '<div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px">' + (i.sematkan ? '<span class="lencana">Disematkan</span>' : '') + '<span class="lencana ' + (i.jenis === 'agenda' ? 'aksen' : 'netral') + '">' + (i.jenis === 'agenda' ? 'Agenda' : 'Pengumuman') + '</span></div>' +
          '<h3>' + e(i.judul) + '</h3><p>' + e(i.isi) + '</p>' +
          '<div class="info-meta"><span>' + ikSafe('kalender') + tglHari(i.tgl) + '</span>' + (i.jam ? '<span>' + ikSafe('jam') + e(i.jam) + ' WIB</span>' : '') + (i.tempat ? '<span>' + ikSafe('lokasi') + e(i.tempat) + '</span>' : '') + '</div>' +
          '<div class="baris-aksi" style="margin-top:12px"><button class="btn btn-garis btn-kecil" data-bagikan="' + i.id + '">' + ikSafe('bagikan') + 'Bagikan ke WA</button></div></div></article>';
      }).join('') : kosong('Belum ada pengumuman.', 'info')) + '</div></section>' +
      '<div class="tumpuk"><section aria-labelledby="agenda"><div class="judul-baris"><h2 id="agenda">Agenda terdekat</h2></div><div class="tumpuk stagger">' + (ag.length ? ag.slice(0, 4).map(function (i) {
        var d = new Date(i.tgl + 'T00:00');
        return '<article class="kartu info-kartu"><div class="tgl-blok" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()].slice(0, 3) + '</small></div>' +
          '<div style="flex:1;min-width:0"><h3>' + e(i.judul) + '</h3><p>' + e(i.isi) + '</p>' +
          '<div class="info-meta"><span>' + ikSafe('kalender') + tglHari(i.tgl) + '</span>' + (i.jam ? '<span>' + ikSafe('jam') + e(i.jam) + ' WIB</span>' : '') + (i.tempat ? '<span>' + ikSafe('lokasi') + e(i.tempat) + '</span>' : '') + '</div>' +
          '<div class="baris-aksi" style="margin-top:12px"><button class="btn btn-garis btn-kecil" data-bagikan="' + i.id + '">' + ikSafe('bagikan') + 'Bagikan ke WA</button></div></div></article>';
      }).join('') : kosong('Belum ada agenda.', 'kalender')) + '</div></section>' +
      '<section class="kartu" aria-labelledby="kontak"><h2 id="kontak">Kontak pengurus</h2><ul class="daftar stagger">' + Cache.pengurus.map(function (p2, i) {
        return '<li class="pengurus-kartu"><span class="avatar">' + e(inisial(p2.nama)) + gbr(p2.foto, 'Foto ' + p2.nama, 'avatar-foto') + '</span><div class="utama-baris"><b>' + e(p2.nama) + '</b><small>' + e(p2.jabatan) + '</small></div>' + (p2.wa ? '<a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + waLink(p2.wa, 'Assalamualaikum ' + p2.jabatan + ' ' + ('RT ' + p.rt + ' RW ' + p.rw) + ', saya warga ingin bertanya…') + '" aria-label="Chat WhatsApp ' + e(p2.nama) + '">' + ikSafe('wa') + 'Chat</a>' : '') + '</li>';
      }).join('') + '</ul><p style="color:var(--redup);font-size:13px;margin:12px 0 0">Sekretariat: ' + e(p.alamat) + '</p></section>' +
      '<section class="kartu warga-kita"><h2>Warga kita</h2><div class="grid" style="grid-template-columns:1fr 1fr"><div class="stat p-hijau"><div class="label">Kepala keluarga</div><div class="nilai" data-hitung="' + kkAktif().length + '">0</div></div><div class="stat p-kuning"><div class="label">Jiwa</div><div class="nilai" data-hitung="' + jiwaTotal() + '">0</div></div></div></section>' +
      '</div></div>' + kegiatanHtml;
  }

  // ========== 8. Login / TOTP / Ganti Password ==========
  function halLogin() {
    return '<div class="kartu" style="max-width:400px;margin:40px auto"><div class="modal-kepala"><h2 id="modalJudul">Masuk SAPA WARGA</h2></div>' +
      '<p style="color:var(--redup);margin-bottom:16px">Masuk dengan email dan kata sandi pengurus RT 02 RW 08 Palebon.</p>' +
      '<form id="fLogin" novalidate>' +
      '<label for="loginEmail">Email</label><input id="loginEmail" type="email" name="email" required placeholder="admin@rt02rw08palebon.id">' +
      '<label for="loginPassword">Kata sandi</label><input id="loginPassword" type="password" name="password" required>' +
      '<p id="loginGalat" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0;display:none"></p>' +
      '<div class="baris-aksi" style="margin-top:16px"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">Masuk</button></div>' +
      '</form><p style="color:var(--redup);font-size:13px;margin-top:12px">Super Admin pertama: email <b>admin@rt02rw08palebon.id</b>, kata sandi <b>admin123</b> (wajib diganti saat login pertama).</p></div>';
  }
  function halTotp() {
    return '<div class="kartu" style="max-width:400px;margin:40px auto"><div class="modal-kepala"><h2 id="modalJudul">Verifikasi TOTP</h2></div>' +
      '<p style="color:var(--redup);margin-bottom:16px">Masukkan kode verifikasi dari Google Authenticator (6 angka).</p>' +
      '<form id="fTotp" novalidate>' +
      '<label for="totpCode">Kode TOTP</label><input id="totpCode" type="text" name="code" inputmode="numeric" maxlength="6" required placeholder="123456">' +
      '<p id="totpGalat" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0;display:none"></p>' +
      '<div class="baris-aksi" style="margin-top:16px"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">Verifikasi</button></div>' +
      '</form></div>';
  }
  function halGantiPassword() {
    return '<div class="kartu" style="max-width:400px;margin:40px auto"><div class="modal-kepala"><h2 id="modalJudul">Ganti Kata Sandi Pertama Kali</h2></div>' +
      '<p style="color:var(--redup);margin-bottom:16px">Kata sandi sementara wajib diganti sebelum mengakses dashboard.</p>' +
      '<form id="fGanti" novalidate>' +
      '<label for="gantiBaru">Kata sandi baru</label><input id="gantiBaru" type="password" name="password" required minlength="6">' +
      '<label for="gantiKonfirm">Konfirmasi kata sandi</label><input id="gantiKonfirm" type="password" name="passwordConfirm" required minlength="6">' +
      '<p id="gantiGalat" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0;display:none"></p>' +
      '<div class="baris-aksi" style="margin-top:16px"><button class="btn" type="submit">Simpan</button></div>' +
      '</form></div>';
  }

  // ========== 8b. Wiring form login / TOTP / ganti password ==========
  function pasangLogin() {
    $('#fLogin').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target;
      var galat = $('#loginGalat'); galat.style.display = 'none';
      doLogin(f.email.value, f.password.value).catch(function (err) {
        galat.textContent = (err && err.message) || 'Gagal masuk.'; galat.style.display = 'block';
      });
    });
  }
  function pasangTotp() {
    App.totpChallengeId = null;
    window.SB.auth.mfa.challenge({ factorId: App.totpFactorId }).then(function (ch) {
      App.totpChallengeId = ch.id;
    }).catch(function (err) { console.error('TOTP challenge gagal', err); });
    $('#fTotp').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target;
      var galat = $('#totpGalat'); galat.style.display = 'none';
      if (!App.totpFactorId) { galat.textContent = 'Faktor TOTP tidak ditemukan.'; galat.style.display = 'block'; return; }
      window.SB.auth.mfa.verify({ factorId: App.totpFactorId, challengeId: App.totpChallengeId || '', code: f.code.value }).then(function () {
        App.totpPending = false; goToHash();
      }).catch(function (err) {
        galat.textContent = (err && err.message) || 'Kode TOTP salah.'; galat.style.display = 'block';
      });
    });
  }
  function pasangGantiPassword() {
    $('#fGanti').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target;
      var galat = $('#gantiGalat'); galat.style.display = 'none';
      if (f.password.value !== f.passwordConfirm.value) { galat.textContent = 'Konfirmasi kata sandi tidak cocok.'; galat.style.display = 'block'; return; }
      window.SB.auth.updateUser({ password: f.password.value }).then(function () {
        return window.sbApi.updateUser(App.profile.auth_id, { must_change_password: false });
      }).then(function () { App.profile.must_change_password = false; location.hash = '#/panel/ringkas'; toast('Kata sandi diganti.'); }).catch(function (err) {
        galat.textContent = (err && err.message) || 'Gagal ganti kata sandi.'; galat.style.display = 'block';
      });
    });
  }

  // ========== 9. HAL: Admin (Super Admin) ==========
  function muatUsers() {
    return sbApi.listUsers().then(function (r) {
      Cache.users = r.data || []; return Cache.users;
    }).catch(function (err) { Cache.users = []; toast('Gagal memuat daftar user: ' + (err.message || err), 'bahaya'); });
  }

  HAL.admin = function () {
    return kepalaHal('Admin Super', 'Kelola akun pengguna dan akses sistem') +
      '<div class="grid grid-2" style="align-items:start">' +
      '<section class="kartu"><h2>Daftar Pengguna</h2><div id="daftarAdminUsers">' + kosong('Memuat…', 'warga') + '</div>' +
      '<button class="btn btn-garis btn-kecil" id="btnTambahUserAdmin">' + ikSafe('tambah') + 'Tambah Pengguna</button></section>' +
      '<section class="kartu"><h2>Tindakan Super Admin</h2>' +
      '<button class="btn btn-garis" id="btnRefreshUsers">' + ikSafe('unduh') + 'Segarkan</button>' +
      '<p style="color:var(--redup);font-size:13px;margin:10px 0">Fitur: buat akun, nonaktifkan/aktifkan, reset kata sandi.</p>' +
      '</section></div>';
  };
  HAL.adminPasca = function () {
    muatUsers().then(renderAdminUsers);
    $('#btnTambahUserAdmin').addEventListener('click', formTambahPengurusAdmin);
    $('#btnRefreshUsers').addEventListener('click', function () { muatUsers().then(renderAdminUsers); });
  };
  function renderAdminUsers() {
    var w = $('#daftarAdminUsers');
    if (!Cache.users || !Cache.users.length) { w.innerHTML = kosong('Belum ada pengguna.', 'warga'); return; }
    var rows = Cache.users.map(function (u) {
      var aktif = u.is_active !== false;
      var must = u.must_change_password === true;
      var toggleLabel = aktif ? 'Nonaktifkan' : 'Aktifkan';
      var toggleBtn = aktif ? 'btn-hapus' : 'btn-garis';
      return '<tr><td><b>' + e(u.username) + '</b></td>' +
        '<td><span class="lencana netral">' + e(u.role) + '</span></td>' +
        '<td><span class="lencana ' + (aktif ? 'sukses' : 'bahaya') + '">' + (aktif ? 'Aktif' : 'Nonaktif') + '</span></td>' +
        '<td><span class="lencana ' + (must ? 'aksen' : 'netral') + '">' + (must ? 'Wajib ganti' : '—') + '</span></td>' +
        '<td style="font-size:12px;color:var(--redup)">' + (u.created_at ? tglPanjang(String(u.created_at).slice(0, 10)) : '—') + '</td>' +
        '<td>' +
        '<button class="btn btn-garis btn-kecil ' + toggleBtn + '" data-toggle-user="' + u.auth_id + '">' + ikSafe('kunci') + ' ' + toggleLabel + '</button> ' +
        '<button class="btn btn-garis btn-kecil" data-reset-pw="' + u.auth_id + '">' + ikSafe('kunci') + 'Reset PW</button>' +
        '</td></tr>';
    }).join('');
    w.innerHTML = '<div class="tabel-wadah"><table><thead><tr><th>Username</th><th>Role</th><th>Status</th><th>Kata Sandi</th><th>Dibuat</th><th>Aksi</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    $$('[data-toggle-user]').forEach(function (b) {
      b.addEventListener('click', function () { toggleUserActive(b.dataset.toggleUser); });
    });
    $$('[data-reset-pw]').forEach(function (b) {
      b.addEventListener('click', function () { resetPasswordAdmin(b.dataset.resetPw); });
    });
  }
  function toggleUserActive(authId) {
    var u = Cache.users.filter(function (x) { return x.auth_id === authId; })[0];
    if (!u) return;
    var akanAktif = u.is_active === false;
    konfirmasi(akanAktif ? 'Aktifkan ' + e(u.username) + '?' : 'Nonaktifkan ' + e(u.username) + '?', 'Akun akan ' + (akanAktif ? 'diaktifkan' : 'dinonaktifkan') + ' dan tidak dapat login.', akanAktif ? 'Aktifkan' : 'Nonaktifkan', function () {
      var p = akanAktif ? sbApi.enableUser(authId) : sbApi.disableUser(authId);
      p.then(function () { toast('Akun ' + (akanAktif ? 'diaktifkan' : 'dinonaktifkan') + '.'); muatUsers().then(renderAdminUsers); }).catch(function (err) { toast(err.message || 'Gagal.', 'bahaya'); });
    });
  }
  function resetPasswordAdmin(authId) {
    var u = Cache.users.filter(function (x) { return x.auth_id === authId; })[0];
    if (!u) return;
    konfirmasi('Reset kata sandi ' + e(u.username) + '?', 'Kata sandi akan diubah menjadi <b>admin123</b> dan pengguna wajib menggantinya saat login berikutnya.', 'Reset', function () {
      window.sbApi.adminAction('reset_password', { user_id: authId, password: 'admin123' }).then(function () {
        return sbApi.updateUser(authId, { must_change_password: true });
      }).then(function () { toast('Kata sandi direset. Pengguna wajib ganti saat login.'); muatUsers().then(renderAdminUsers); }).catch(function (err) { toast(err.message || 'Gagal reset kata sandi.', 'bahaya'); });
    });
  }
  function formTambahPengurusAdmin() {
    modal('<form id="fAddAdmin" novalidate><div class="modal-kepala"><h2 id="modalJudul">Tambah Akun Pengurus</h2><button type="button" class="ikon-btn" data-tutup>' + ikSafe('tutup') + '</button></div>' +
      '<p style="color:var(--redup);margin-bottom:12px">Email akan digunakan untuk login. Kata sandi akan dikirim ke pengurus secara terpisah.</p>' +
      '<label>Email</label><input id="addEmail" type="email" name="email" required>' +
      '<label>Kata sandi sementara</label><input id="addPassword" type="password" name="password" required minlength="6" value="admin123">' +
      '<label>Nama lengkap</label><input id="addNama" name="nama" required>' +
      '<label>Jabatan</label><select id="addJabatan" name="jabatan"><option>Ketua RT</option><option>Sekretaris</option><option>Bendahara</option><option>Seksi Keamanan</option></select>' +
      '<label>WhatsApp</label><input id="addWa" name="wa" inputmode="tel">' +
      '<p id="addGalat" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0;display:none"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">Buat Akun</button></div></form>', function (m) {
      $('#fAddAdmin', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target;
        window.sbApi.adminAction('create', {
          email: f.email.value, password: f.password.value,
          username: f.email.value, role: 'pengurus'
        }).then(function () {
          return window.sbApi.savePengurus({ jabatan: f.jabatan.value, nama: f.nama.value, wa: f.wa.value, urutan: Cache.pengurus.length + 1 });
        }).then(function () { tutupModal(); toast('Akun pengurus dibuat.'); muatUsers().then(renderAdminUsers); }).catch(function (err) {
          $('#addGalat', m).textContent = err.message || 'Gagal membuat akun.'; $('#addGalat', m).style.display = 'block';
        });
      });
    });
  }

  // ========== 10. HAL: Galeri Kegiatan ==========
  HAL.kegiatan = function () {
    var bolehTulis = isSuperAdmin() || isPengurus();
    return kepalaHal('Galeri Kegiatan', 'Foto kegiatan RT 02 RW 08 Palebon') +
      '<div class="alat" style="margin-bottom:16px">' + (bolehTulis ? '<button class="btn" id="btnTambahKegiatan">' + ikSafe('tambah') + 'Tambah Kegiatan</button>' : '') + '</div>' +
      '<div id="daftarKegiatan">' + (Cache.kegiatan.length ? renderKegiatanGrid() : kosong('Belum ada kegiatan.', 'kegiatan')) + '</div>';
  };
  function renderKegiatanGrid() {
    return '<div class="galeri stagger">' + Cache.kegiatan.map(function (g) {
      var img = g.foto_url ? '<img src="' + e(g.foto_url) + '" alt="' + e(g.judul) + '">' : '<div style="width:100%;height:0;padding-bottom:75%;background:var(--permukaan-2);display:flex;align-items:center;justify-content:center;color:var(--redup);font-size:12px">Tanpa foto</div>';
      var bisaHapus = isSuperAdmin() || (g.created_by && g.created_by === (App.user && App.user.id));
      var bisaEdit = bolehTulis;
      return '<figure class="galeri-item" data-kegiatan="' + g.id + '">' + img +
        '<figcaption><b>' + e(g.judul) + '</b><br><small style="color:var(--redup)">' + tglPanjang(g.tanggal) + '</small>' +
        (g.deskripsi ? '<br><span style="font-size:12px;color:var(--redup)">' + e(g.deskripsi) + '</span>' : '') +
        (bisaEdit ? '<button class="btn btn-garis btn-kecil" data-edit-kegiatan="' + g.id + '" style="float:right;margin-top:6px">' + ikSafe('sunting') + 'Ubah</button>' : '') +
        (bisaHapus ? '<button class="btn btn-hapus btn-kecil" data-hapus-kegiatan="' + g.id + '" style="float:right;margin-top:6px">' + ikSafe('tutup') + 'Hapus</button>' : '') +
        '</figcaption></figure>';
    }).join('') + '</div>';
  }
  HAL.kegiatanPasca = function () {
    $('#btnTambahKegiatan').addEventListener('click', formTambahKegiatan);
    $('#daftarKegiatan').addEventListener('click', function (ev) {
      var h = ev.target.closest('[data-hapus-kegiatan]');
      if (h) { konfirmasi('Hapus kegiatan?', 'Foto dan data kegiatan akan dihapus.', 'Hapus', function () {
        window.sbApi.deleteKegiatan(h.dataset.hapusKegiatan).then(function () { toast('Dihapus'); muatKegiatan().then(render); }).catch(function (err) { toast(err.message, 'bahaya'); });
      }); }
      var ed = ev.target.closest('[data-edit-kegiatan]');
      if (ed) { var item = Cache.kegiatan.filter(function (x) { return x.id === ed.dataset.editKegiatan; })[0]; if (item) formTambahKegiatan(item); }
    });
  };
  function formTambahKegiatan(edit) {
    var g = edit || { judul: '', deskripsi: '', tanggal: hariIni(), foto_url: '', storage_path: '' };
    var fotoFile = null;
    modal('<form id="fKegiatan" novalidate><div class="modal-kepala"><h2 id="modalJudul">' + (edit ? 'Ubah Kegiatan' : 'Tambah Kegiatan') + '</h2><button type="button" class="ikon-btn" data-tutup>' + ikSafe('tutup') + '</button></div>' +
      '<label>Judul kegiatan</label><input id="kgJudul" name="judul" required value="' + e(g.judul) + '">' +
      '<label>Tanggal</label><input id="kgTgl" type="date" name="tanggal" required value="' + e(g.tanggal) + '">' +
      '<label>Deskripsi</label><textarea id="kgDesc" name="deskripsi">' + e(g.deskripsi || '') + '</textarea>' +
      '<label>Foto kegiatan</label><input type="file" id="kgFoto" accept="image/*">' +
      (g.foto_url ? '<p style="color:var(--redup);font-size:13px">Foto saat ini: <a href="' + e(g.foto_url) + '" target="_blank">Lihat</a></p>' : '') +
      '<p id="kgGalat" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0;display:none"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + (edit ? 'Simpan' : 'Unggah & Simpan') + '</button></div></form>', function (m) {
      var inp = $('#kgFoto', m);
      inp.addEventListener('change', function () { fotoFile = this.files[0] || null; });
      $('#fKegiatan', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target;
        if (!f.judul.value.trim() || !f.tgl.value) { $('#kgGalat', m).textContent = 'Judul dan tanggal wajib diisi.'; $('#kgGalat', m).style.display = 'block'; return; }
        var simpanData = function (fotoUrl, storagePath) {
          var row = { judul: f.judul.value.trim(), deskripsi: f.deskripsi ? f.deskripsi.value.trim() : '', tanggal: f.tgl.value, foto_url: fotoUrl, storage_path: storagePath, created_by: App.user && App.user.id };
          if (edit) { row.id = g.id; }
          var p = window.sbApi.saveKegiatan(row);
          p.then(function () {
            if (fotoFile) {
              var path = 'kegiatan/' + idBaru('kg') + '/' + fotoFile.name;
              return window.sbApi.uploadFoto(fotoFile, path).then(function () {
                return window.sbApi.getFotoUrl(path);
              }).then(function (url) {
                return window.sbApi.saveKegiatan(Object.assign({}, row, { foto_url: url, storage_path: path }));
              });
            }
          }).then(function () { tutupModal(); toast('Kegiatan disimpan.'); muatKegiatan().then(render); }).catch(function (err) { $('#kgGalat', m).textContent = err.message || 'Gagal menyimpan.'; $('#kgGalat', m).style.display = 'block'; });
        };
        // Upload foto dulu jika ada, baru simpan data dengan URL foto
        if (fotoFile) {
          var path = 'kegiatan/' + idBaru('kg') + '/' + fotoFile.name;
          window.sbApi.uploadFoto(fotoFile, path).then(function () {
            return window.sbApi.getFotoUrl(path);
          }).then(function (url) { simpanData(url, path); }).catch(function (err) { $('#kgGalat', m).textContent = err.message || 'Gagal upload foto.'; $('#kgGalat', m).style.display = 'block'; });
        } else {
          simpanData(g.foto_url || '', g.storage_path || '');
        }
      });
    });
  }

  // ========== 11. HAL: Pengaturan (disederhanakan untuk Supabase) ==========
  HAL.pengaturan = function () {
    var p = Cache.pengaturan || {};
    return kepalaHal('Pengaturan', 'Identitas RT, tampilan, dan data') +
      '<div class="grid grid-2" style="align-items:start"><div class="tumpuk">' +
      '<form class="kartu" id="fIdentitas"><h2>Identitas RT</h2><div class="form-grid">' +
      '<label>Nomor RT</label><input id="pRt" name="rt" value="' + e(p.rt) + '" maxlength="3">' +
      '<label>Nomor RW</label><input id="pRw" name="rw" value="' + e(p.rw) + '" maxlength="3">' +
      '<label>Kelurahan</label><input id="pKel" name="kelurahan" value="' + e(p.kelurahan) + '">' +
      '<label>Kecamatan</label><input id="pKec" name="kecamatan" value="' + e(p.kecamatan) + '">' +
      '<label>Kota</label><input id="pKota" name="kota" value="' + e(p.kota) + '">' +
      '<label>Provinsi</label><input id="pProv" name="provinsi" value="' + e(p.provinsi) + '">' +
      '<label>Alamat sekretariat</label><input id="pAlamat" name="alamat" value="' + e(p.alamat) + '">' +
      '<label>Iuran per bulan (Rp)</label><input id="pIuran" name="iuran" inputmode="numeric" value="' + e(p.iuran || '') + '">' +
      '<label>Iuran dihitung sejak</label><input id="pMulai" name="iuranMulai" type="month" value="' + e(p.iuran_mulai) + '">' +
      '<label>Cara bayar</label><textarea id="pBayar" name="caraBayar">' + e(p.cara_bayar || '') + '</textarea>' +
      '<button class="btn" type="submit">' + ikSafe('cek') + 'Simpan identitas</button></form>' +
      '<section class="kartu"><h2>Pengurus</h2><div id="daftarPengurusSet">' + (Cache.pengurus.length ? '<ul class="daftar">' + Cache.pengurus.map(function (p2) {
        return '<li><span class="avatar">' + e(inisial(p2.nama)) + gbr(p2.foto, 'Foto', 'avatar-foto') + '</span><div class="utama-baris"><b>' + e(p2.nama) + '</b><small>' + e(p2.jabatan) + '</small></div></li>';
      }).join('') + '</ul>' : kosong('Belum ada pengurus.', 'warga')) + '</div></section>' +
      '</div><div class="tumpuk">' +
      '<form class="kartu" id="fTampilan"><h2>Tampilan</h2>' +
      '<label>Nama di kop & judul</label><input id="tNama" name="nama" value="' + e((Cache.pengaturan && Cache.pengaturan.nama) || '') + '">' +
      '<label>Warna utama</label><input id="tUtama" name="utama" type="color" value="' + (p.tema_utama || '#17365D') + '">' +
      '<label>Warna aksen</label><input id="tAksen" name="aksen" type="color" value="' + (p.tema_aksen || '#F2A541') + '">' +
      '<label>Mode</label><select id="tMode" name="mode"><option value="auto">Ikuti perangkat</option><option value="terang">Terang</option><option value="gelap">Gelap</option></select>' +
      '<button class="btn" type="submit">' + ikSafe('cek') + 'Simpan tampilan</button></form>' +
      '<section class="kartu"><h2>Data & cadangan</h2><p style="color:var(--redup);margin:0 0 12px">Data tersimpan di Supabase cloud. Cadangan otomatis tersimpan di server.</p>' +
      '<div class="baris-aksi"><button class="btn" id="btnCadanganCloud">' + ikSafe('unduh') + 'Unduh Cadangan JSON</button>' +
      '<label class="btn btn-garis" for="impJsonCloud" style="margin:0">' + ikSafe('unggah') + 'Pulihkan JSON</label><input type="file" id="impJsonCloud" accept=".json" class="sr"></div>' +
      '<button class="btn btn-hapus btn-kecil" id="btnKosongkanCloud">Kosongkan Semua Data</button></section></div></div>';
  };
  HAL.pengaturanPasca = function () {
    $('#fIdentitas').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target;
      var data = { rt: f.rt.value, rw: f.rw.value, kelurahan: f.kelurahan.value, kecamatan: f.kecamatan.value, kota: f.kota.value, provinsi: f.provinsi.value, alamat: f.alamat.value, iuran: Number(f.iuran.value) || 0, iuran_mulai: f.iuranMulai.value, cara_bayar: f.caraBayar.value };
      window.sbApi.savePengaturan(data).then(function () { muatPengaturan(); toast('Identitas RT disimpan.'); render(); }).catch(function (err) { toast(err.message, 'bahaya'); });
    });
    $('#btnCadanganCloud').addEventListener('click', function () {
      var semua = { pengaturan: Cache.pengaturan, pengurus: Cache.pengurus, kk: Cache.kk, anggota: Cache.anggota, kas: Cache.kas, iuran: Cache.iuran, info: Cache.info, surat: Cache.surat, kegiatan: Cache.kegiatan, mutasi: Cache.mutasi };
      var blob = new Blob([JSON.stringify(semua, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = 'cadangan-rt-' + hariIni() + '.json'; document.body.appendChild(a); a.click(); URL.revokeObjectURL(url); a.remove();
      toast('Cadangan diunduh.');
    });
    $('#btnKosongkanCloud').addEventListener('click', function () {
      konfirmasi('Kosongkan semua data?', 'Semua data warga, kas, iuran, kegiatan dihapus dari Supabase. Tidak bisa dibatalkan.', 'Kosongkan', function () {
        toast('Fitur kosongkan data lewat Supabase perlu dijalankan per tabel.', 'bahaya');
      });
    });
  };

  // ========== 12. HAL: Ringkas, Warga, Iuran, Kas, Info, Surat (disesuaikan Supabase) ==========
  HAL.ringkas = function () {
    var b = bulanKey();
    var kkB = kkAktif();
    var lunas = kkB.filter(function (k) { return sudahBayar(b, k.id); }).length;
    var pers = kkB.length ? Math.round(lunas / kkB.length * 100) : 0;
    var tetap = kkB.filter(function (k) { return k.status === 'tetap'; }).length;
    var l = 0, p = 0; kkB.forEach(function (k) { anggotaKK(k.id).forEach(function (a) { if (a.jk === 'P') p++; else l++; }); });
    var km = { masuk: 0, keluar: 0 }; Cache.kas.forEach(function (x) { if (String(x.tgl).slice(0, 7) === b) { if (x.jenis === 'masuk') km.masuk += Number(x.jumlah); else km.keluar += Number(x.jumlah); } });
    var sapa = (function () { var j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; })();
    var nunggak = kkB.map(function (k) { return { k: k, t: tunggakan(k) }; }).filter(function (x) { return x.t.length; }).sort(function (a, c) { return c.t.length - a.t.length; });
    return '<section class="sapa-kartu"><div><small>' + tglHari(hariIni()) + ' · ' + e('RT ' + (Cache.pengaturan && Cache.pengaturan.rt) + ' / RW ' + (Cache.pengaturan && Cache.pengaturan.rw)) + '</small><h1>' + sapa + ', Pengurus</h1><p>' + (nunggak.length ? nunggak.length + ' KK perlu diingatkan iurannya' : 'Semua iuran lancar') + '.</p></div><div class="baris-aksi"><a class="btn" href="#/panel/warga">' + ikSafe('tambah') + 'Data Warga</a><a class="btn btn-garis" href="#/panel/info/baru">' + ikSafe('info') + 'Buat Pengumuman</a></div></section>' +
      '<div class="grid grid-4 stagger">' +
      '<div class="kartu stat p-hijau"><div class="label"><i>' + ikSafe('warga') + '</i>Kepala keluarga</div><div class="nilai" data-hitung="' + kkB.length + '">0</div><div class="sub">' + tetap + ' tetap · ' + (kkB.length - tetap) + ' kontrak</div></div>' +
      '<div class="kartu stat p-kuning"><div class="label"><i>' + ikSafe('jiwa') + '</i>Jiwa</div><div class="nilai" data-hitung="' + (l + p) + '">0</div><div class="sub">' + l + ' L · ' + p + ' P</div></div>' +
      '<div class="kartu stat p-oranye"><div class="label"><i class="aksen">' + ikSafe('iuran') + '</i>Iuran ' + namaBulan(b) + '</div><div class="nilai">' + pers + '%</div><div class="batang" role="progressbar" aria-valuenow="' + pers + '"><span style="width:' + pers + '%"></span></div><div class="sub" style="margin-top:6px">' + lunas + ' dari ' + kkB.length + ' KK lunas</div></div>' +
      '<div class="kartu stat p-ungu"><div class="label"><i>' + ikSafe('dompet') + '</i>Saldo kas</div><div class="nilai" data-rp data-hitung="' + saldo() + '">0</div><div class="sub">+' + rp(km.masuk) + ' · −' + rp(km.keluar) + ' bulan ini</div></div>' +
      '</div>';
  };
  HAL.warga = function () {
    return kepalaHal('Data Warga', kkAktif().length + ' KK · ' + jiwaTotal() + ' jiwa', '<button class="btn btn-garis" id="btnTambahKK">' + ikSafe('tambah') + 'Tambah KK</button>') +
      '<div id="daftarWarga"></div>';
  };
  HAL.wargaPasca = function () {
    $('#btnTambahKK').addEventListener('click', formKK);
    gambarWarga();
  };
  function gambarWarga() {
    var w = $('#daftarWarga'); if (!w) return;
    var hasil = kkAktif().sort(function (a, c) { return (a.alamat || '').localeCompare(c.alamat || '', 'id', { numeric: true }); });
    w.innerHTML = hasil.length ? '<div class="kk-grid stagger">' + hasil.map(function (k) {
      var ang = anggotaKK(k.id);
      var t = tunggakan(k);
      return '<div class="kartu kk-kartu" data-kk="' + k.id + '"><div class="atas-kk"><span class="avatar">' + e(inisial(k.kepala || '-')) + '</span><div class="utama-baris" style="min-width:0;flex:1"><b style="display:block">' + e(k.kepala || '-') + '</b><small class="mono">KK ' + e(k.no_kk || '-') + '</small></div></div>' +
        '<div class="meta"><span class="lencana ' + (k.status === 'kontrak' ? 'aksen' : '') + '">' + (k.status === 'kontrak' ? 'Kontrak' : 'Tetap') + '</span><span class="lencana netral">' + ang.length + ' jiwa</span>' + (t.length ? '<span class="lencana bahaya">Nunggak ' + t.length + ' bln</span>' : '') + '</div>' +
        '<div class="meta">' + ikSafe('lokasi').replace('<svg', '<svg width="14" height="14" style="fill:none;stroke:currentColor;stroke-width:2"') + e(k.alamat || '-') + '</div></div>';
    }).join('') + '</div>' : kosong('Belum ada data KK.', 'warga');
  }
  function formKK(edit) {
    var k = edit || { no_kk: '', alamat: '', status: 'tetap', wa: '', tarif: 'penuh', tarif_nominal: 0, anggota: [] };
    var ang = k.anggota && k.anggota.length ? k.anggota : [{ nama: '', nik: '', hubungan: 'Kepala Keluarga', jk: 'L', tempatLahir: '', tglLahir: '', agama: 'Islam', kawin: 'Belum Kawin', pekerjaan: '' }];
    var HUB = ['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Lainnya'];
    var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
    var KAWIN = ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'];
    function opsi(arr, nilai) { return arr.map(function (x) { return '<option' + (x === nilai ? ' selected' : '') + '>' + e(x) + '</option>'; }).join(''); }
    function barisAnggota(a, i) {
      a = a || { jk: 'L', hubungan: i === 0 ? 'Kepala Keluarga' : 'Anak', agama: 'Islam', kawin: i === 0 ? 'Kawin' : 'Belum Kawin' };
      var p = 'a' + i + '-' + Math.random().toString(36).slice(2, 6);
      return '<div class="anggota-baris" data-anggota><div class="kepala-baris"><span>' + (i === 0 ? 'Kepala keluarga' : 'Anggota') + '</span>' + (i === 0 ? '' : '<button type="button" class="btn btn-hapus btn-kecil" data-hapus-anggota>Hapus</button>') + '</div><div class="form-grid">' +
        '<label>Nama</label><input name="nama" value="' + e(a.nama) + '">' +
        '<label>NIK</label><input name="nik" inputmode="numeric" maxlength="16" value="' + e(a.nik) + '">' +
        '<label>Hubungan</label><select name="hubungan">' + opsi(HUB, a.hubungan) + '</select>' +
        '<label>Jenis kelamin</label><select name="jk"><option value="L" ' + (a.jk === 'L' ? 'selected' : '') + '>Laki-laki</option><option value="P" ' + (a.jk === 'P' ? 'selected' : '') + '>Perempuan</option></select>' +
        '<label>Tempat lahir</label><input name="tempatLahir" value="' + e(a.tempatLahir) + '">' +
        '<label>Tanggal lahir</label><input name="tglLahir" type="date" value="' + e(a.tglLahir) + '">' +
        '<label>Agama</label><select name="agama">' + opsi(AGAMA, a.agama) + '</select>' +
        '<label>Status kawin</label><select name="kawin">' + opsi(KAWIN, a.kawin) + '</select>' +
        '<label>Pekerjaan</label><input name="pekerjaan" value="' + e(a.pekerjaan) + '">' +
        '</div></div>';
    }
    modal('<form id="fKK" novalidate><div class="modal-kepala"><h2 id="modalJudul">' + (edit ? 'Ubah KK' : 'Tambah KK') + '</h2><button type="button" class="ikon-btn" data-tutup>' + ikSafe('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      '<label>No. KK</label><input id="fNoKK" name="noKK" inputmode="numeric" maxlength="16" value="' + e(k.no_kk) + '">' +
      '<label>Alamat / blok</label><input id="fAlamat" name="alamat" required value="' + e(k.alamat) + '" placeholder="Blok A No. 1">' +
      '<label>Status tinggal</label><select id="fStatus" name="status"><option value="tetap" ' + (k.status === 'tetap' ? 'selected' : '') + '>Tetap</option><option value="kontrak" ' + (k.status === 'kontrak' ? 'selected' : '') + '>Kontrak</option></select>' +
      '<label>No. WhatsApp</label><input id="fWA" name="wa" inputmode="tel" value="' + e(k.wa) + '">' +
      '<label>Jenis iuran</label><select id="fTarif" name="tarif"><option value="penuh" ' + (k.tarif === 'penuh' ? 'selected' : '') + '>Penuh</option><option value="sampah" ' + (k.tarif === 'sampah' ? 'selected' : '') + '>Hanya sampah</option><option value="kontrak" ' + (k.tarif === 'kontrak' ? 'selected' : '') + '>Kontrak</option><option value="manual" ' + (k.tarif === 'manual' ? 'selected' : '') + '>Nominal manual</option><option value="tidak" ' + (k.tarif === 'tidak' ? 'selected' : '') + '>Tidak ikut</option></select>' +
      '<div data-blok="manual" ' + (k.tarif === 'manual' ? '' : 'hidden') + '><label>Nominal manual (Rp)</label><input id="fTarifNom" name="tarifNominal" inputmode="numeric" value="' + e(k.tarif_nominal || '') + '"></div>' +
      '</div>' +
      '<h3 style="font-size:15px;margin:6px 0 10px">Anggota keluarga</h3><div id="wadahAnggota">' + ang.map(barisAnggota).join('') + '</div>' +
      '<button type="button" class="btn btn-garis btn-kecil" id="tambahAnggota">' + ikSafe('tambah') + 'Tambah anggota</button>' +
      '<p id="galatKK" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ikSafe('cek') + 'Simpan</button></div></form>', function (m) {
      var wadah = $('#wadahAnggota', m);
      $('#tambahAnggota', m).addEventListener('click', function () { wadah.insertAdjacentHTML('beforeend', barisAnggota(null, wadah.children.length)); });
      wadah.addEventListener('click', function (ev) { if (ev.target.closest('[data-hapus-anggota]')) ev.target.closest('[data-anggota]').remove(); });
      $('#fTarif', m).addEventListener('change', function () { $('[data-blok="manual"]', m).hidden = this.value !== 'manual'; });
      $('#fKK', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target, galat = '';
        var anggota = $$('[data-anggota]', f).map(function (b) {
          var o = {}; $$('input,select', b).forEach(function (x) { if (x.type !== 'checkbox') o[x.name] = x.value.trim(); });
          return Object.assign({ id: b.dataset.aid || idBaru('ag') }, o);
        }).filter(function (a) { return a.nama; });
        if (!f.alamat.value.trim()) galat = 'Alamat wajib diisi.';
        else if (!anggota.length) galat = 'Isi minimal nama kepala keluarga.';
        else if (f.noKK.value && !/^\d{16}$/.test(f.noKK.value)) galat = 'No. KK harus 16 angka.';
        $('#galatKK', f).textContent = galat; if (galat) return;
        var data = {
          no_kk: f.noKK.value.trim(), alamat: f.alamat.value.trim(), status: f.status.value, wa: f.wa.value.trim(),
          tarif: f.tarif.value, tarif_nominal: f.tarif.value === 'manual' ? (Number(f.tarifNominal.value.replace(/\D/g, '')) || 0) : 0,
          kepala: anggota[0].nama, created_by: App.user && App.user.id
        };
        if (edit) { data.id = k.id; }
        window.sbApi.saveKK(data).then(function (r) {
          var kkId = (r.data && r.data[0] && r.data[0].id) || (edit ? k.id : idBaru('kk'));
          // simpan anggota
          var promises = anggota.map(function (a) { a.kk_id = kkId; return window.sbApi.saveAnggota(a); });
          return Promise.all(promises);
        }).then(function () { tutupModal(); toast('KK disimpan.'); muatKK().then(render); }).catch(function (err) { $('#galatKK', f).textContent = err.message || 'Gagal menyimpan.'; });
      });
    });
  }

  HAL.iuran = function () {
    var b = bulanKey();
    var kkB = kkAktif();
    var lunas = kkB.filter(function (k) { return sudahBayar(b, k.id); }).length;
    var pers = kkB.length ? Math.round(lunas / kkB.length * 100) : 0;
    var p = Cache.pengaturan || {};
    return kepalaHal('Iuran Bulanan', 'Tandai lunas per KK · otomatis masuk kas') +
      '<div class="kartu" style="margin-bottom:16px"><div class="ringkas-iuran"><div class="cincin" style="--p:' + pers + '" data-label="' + pers + '%" role="img" aria-label="' + pers + ' persen lunas"></div><div style="flex:1;min-width:180px">' +
      '<div class="bulan-nav"><button class="btn btn-garis btn-ikon" data-geser="-1">' + ikSafe('kiri') + '</button><b>' + namaBulan(b) + '</b><button class="btn btn-garis btn-ikon" data-geser="1">' + ikSafe('kanan') + '</button></div>' +
      '<p style="margin:10px 0 0;color:var(--redup)">' + lunas + '/' + kkB.length + ' KK lunas (' + pers + '%)</p></div>' +
      '<div class="baris-aksi"><button class="btn btn-garis" id="salinRekapWA">' + ikSafe('bagikan') + 'Salin daftar belum bayar</button></div></div></div>' +
      '<div class="kartu" style="padding:6px 18px">' + (kkB.length ? '<ul class="daftar stagger">' + kkB.sort(function (a, c) { return (a.alamat || '').localeCompare(c.alamat || '', 'id', { numeric: true }); }).map(function (k) {
        var l = sudahBayar(b, k.id);
        return '<li><span class="avatar' + (l ? '' : ' aksen') + '">' + e(inisial(k.kepala || '-')) + '</span><div class="utama-baris"><b>' + e(k.kepala || '-') + '</b><small>' + e(k.alamat || '-') + ' · ' + (nominalKK(k) ? rp(nominalKK(k)) : 'nominal belum diatur') + '</small></div>' +
          (k.wa && !l ? '<a class="btn btn-wa btn-kecil btn-ikon" target="_blank" rel="noopener" href="' + waLink(k.wa, 'Pengingat iuran ' + namaBulan(b)) + '" aria-label="Ingatkan">' + ikSafe('wa') + '</a>' : '') +
          '<button class="btn btn-garis btn-kecil tombol-lunas" data-lunas="' + k.id + '" aria-pressed="' + l + '">' + (l ? ikSafe('cek') + 'Lunas' : 'Tandai lunas') + '</button></li>';
      }).join('') + '</ul>' : kosong('Tidak ada KK.', 'cek')) + '</div>';
  };
  HAL.iuranPasca = function () {
    $('#isi').addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-geser]');
      if (g) { var b = Cache.pengaturan && Cache.pengaturan.iuran_mulai ? Cache.pengaturan.iuran_mulai : bulanKey(); var nb = geserBulan(b, +g.dataset.geser); window.sbApi.savePengaturan({ iuran_mulai: nb }).then(function () { muatPengaturan(); render(); }); }
      var l = ev.target.closest('[data-lunas]');
      if (l) {
        var id = l.dataset.lunas, k = cariKK(id), b = Cache.pengaturan && Cache.pengaturan.iuran_mulai ? Cache.pengaturan.iuran_mulai : bulanKey();
        var jadi = !sudahBayar(b, id);
        if (jadi) { window.sbApi.saveIuran({ bulan: b, kk_id: id, tgl_bayar: hariIni(), nominal: nominalKK(k), created_by: App.user && App.user.id }).then(function () { toast(k.kepala + ' lunas.'); render(); }).catch(function (err) { toast(err.message, 'bahaya'); }); }
        else { window.SB.from('rt_iuran').delete().eq('bulan', b).eq('kk_id', id).then(function () { toast('Status lunas dibatalkan.'); render(); }).catch(function (err) { toast(err.message, 'bahaya'); }); }
      }
    });
  };

  HAL.kas = function () {
    var b = bulanKey();
    var km = { masuk: 0, keluar: 0 }; Cache.kas.forEach(function (x) { if (String(x.tgl).slice(0, 7) === b) { if (x.jenis === 'masuk') km.masuk += Number(x.jumlah); else km.keluar += Number(x.jumlah); } });
    return kepalaHal('Kas RT', 'Saldo per hari ini', '<button class="btn" data-kas-baru>' + ikSafe('tambah') + 'Catat Transaksi</button>') +
      '<div class="grid grid-4 stagger">' +
      '<div class="kartu stat"><div class="label"><i>' + ikSafe('dompet') + '</i>Saldo</div><div class="nilai" data-rp data-hitung="' + saldo() + '">0</div></div>' +
      '<div class="kartu stat"><div class="label"><i>' + ikSafe('unduh') + '</i>Masuk ' + namaBulan(b, true) + '</div><div class="nilai masuk" data-rp data-hitung="' + km.masuk + '">0</div></div>' +
      '<div class="kartu stat"><div class="label"><i class="aksen">' + ikSafe('unggah') + '</i>Keluar ' + namaBulan(b, true) + '</div><div class="nilai keluar" data-rp data-hitung="' + km.keluar + '">0</div></div>' +
      '<div class="kartu stat"><div class="label">Transaksi</div><div class="nilai">' + Cache.kas.length + '</div></div>' +
      '</div>' +
      '<section class="kartu" style="margin-bottom:16px"><h2>Arus kas</h2><div id="daftarKas"></div></section>';
  };
  HAL.kasPasca = function () {
    $('[data-kas-baru]').addEventListener('click', formKas);
    gambarKas();
  };
  function gambarKas() {
    var w = $('#daftarKas'); if (!w) return;
    var d = Cache.kas.slice(0, 60);
    w.innerHTML = d.length ? '<div class="tabel-wadah"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="angka">Jumlah</th></tr></thead><tbody>' +
      d.map(function (x) { return '<tr><td>' + tglPanjang(x.tgl) + '</td><td>' + e(x.ket) + '</td><td><span class="lencana ' + (x.jenis === 'masuk' ? '' : 'aksen') + '">' + e(x.kategori) + '</span></td><td class="angka ' + x.jenis + '"><b>' + (x.jenis === 'masuk' ? '+' : '−') + rp(x.jumlah) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : kosong('Belum ada transaksi.', 'kas');
  }
  function formKas(edit) {
    var x = edit || { jenis: 'keluar', tgl: hariIni(), kategori: 'Kebersihan', ket: '', jumlah: 0 };
    var KAT_MASUK = ['Iuran', 'Donasi', 'Sewa fasilitas', 'Saldo awal', 'Lainnya'];
    var KAT_KELUAR = ['Uang meja', 'Kebersihan', 'Keamanan', 'Listrik', 'Perbaikan', 'Sosial', 'Kegiatan', 'Administrasi', 'Lainnya'];
    modal('<form id="fKas" novalidate><div class="modal-kepala"><h2 id="modalJudul">' + (edit ? 'Ubah Transaksi' : 'Catat Transaksi') + '</h2><button type="button" class="ikon-btn" data-tutup>' + ikSafe('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      '<label>Jenis</label><select id="kJenis" name="jenis"><option value="masuk" ' + (x.jenis === 'masuk' ? 'selected' : '') + '>Pemasukan</option><option value="keluar" ' + (x.jenis === 'keluar' ? 'selected' : '') + '>Pengeluaran</option></select>' +
      '<label>Jumlah (Rp)</label><input id="kJml" name="jumlah" inputmode="numeric" required value="' + (x.jumlah ? Number(x.jumlah).toLocaleString('id-ID') : '') + '">' +
      '<label>Tanggal</label><input id="kTgl" name="tgl" type="date" required value="' + e(x.tgl) + '">' +
      '<label>Kategori</label><select id="kKat" name="kategori"></select>' +
      '<label>Keterangan</label><input id="kKet" name="ket" required value="' + e(x.ket) + '">' +
      '</div>' +
      '<p id="galatKas" role="alert" style="color:var(--bahaya);font-weight:600;margin:0"></p>' +
      '<div class="modal-kaki">' + (edit ? '<button type="button" class="btn btn-hapus kiri" data-hapus>' + ikSafe('tutup') + ' Hapus</button>' : '') + '<button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ikSafe('cek') + 'Simpan</button></div></form>', function (m) {
      var sel = $('#kKat', m);
      function isiKat() { sel.innerHTML = opsiArr(x.jenis === 'masuk' ? KAT_MASUK : KAT_KELUAR, x.kategori); }
      isiKat();
      $('#kJenis', m).addEventListener('change', function () { x.jenis = this.value; isiKat(); });
      $('#fKas', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target, n = Number(f.jumlah.value.replace(/\D/g, ''));
        if (!n) { $('#galatKas', m).textContent = 'Jumlah harus lebih dari 0.'; return; }
        if (!f.ket.value.trim()) { $('#galatKas', m).textContent = 'Keterangan wajib diisi.'; return; }
        var data = { jenis: f.jenis.value, jumlah: n, tgl: f.tgl.value, kategori: f.kategori.value, ket: f.ket.value.trim(), created_by: App.user && App.user.id };
        if (edit) { data.id = x.id; }
        window.sbApi.saveKas(data).then(function () { tutupModal(); toast((data.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran') + ' ' + rp(n) + ' dicatat.'); muatKas().then(render); }).catch(function (err) { $('#galatKas', m).textContent = err.message || 'Gagal menyimpan.'; });
      });
      if (edit) {
        $('[data-hapus]', m).addEventListener('click', function () { window.sbApi.deleteKas(x.id).then(function () { tutupModal(); toast('Transaksi dihapus.'); muatKas().then(render); }).catch(function (err) { toast(err.message, 'bahaya'); }); });
      }
    });
  }

  HAL.info = function () {
    var peng = Cache.info.filter(function (i) { return i.jenis === 'pengumuman'; });
    var ag = Cache.info.filter(function (i) { return i.jenis === 'agenda'; });
    return kepalaHal('Pengumuman & Agenda', 'Tampil di halaman publik warga', '<a class="btn btn-garis" href="#/" target="_blank" rel="noopener">Lihat halaman publik</a><button class="btn" data-info-baru>' + ikSafe('tambah') + 'Buat Baru</button>') +
      '<div class="grid grid-2" style="align-items:start"><section><h2>Pengumuman</h2><div class="tumpuk stagger">' + (peng.length ? peng.map(function (i) { return kartuInfoAdmin(i); }).join('') : kosong('Belum ada pengumuman.', 'info')) + '</div></section>' +
      '<section><h2>Agenda</h2><div class="tumpuk stagger">' + (ag.length ? ag.map(function (i) { return kartuInfoAdmin(i); }).join('') : kosong('Belum ada agenda.', 'kalender')) + '</div></section></div>';
  };
  function kartuInfoAdmin(i) {
    return '<article class="kartu info-kartu"><h3>' + e(i.judul) + '</h3><p>' + e(i.isi) + '</p><div class="baris-aksi" style="margin-top:8px"><button class="btn btn-garis btn-kecil" data-ubah-info="' + i.id + '">' + ikSafe('sunting') + 'Ubah</button><button class="btn btn-hapus btn-kecil" data-hapus-info="' + i.id + '">' + ikSafe('tutup') + 'Hapus</button></div></article>';
  }
  HAL.infoPasca = function () {
    $('[data-info-baru]').addEventListener('click', function () { formInfo(); });
    $('#isi').addEventListener('click', function (ev) {
      var u = ev.target.closest('[data-ubah-info]'), h = ev.target.closest('[data-hapus-info]');
      if (u) formInfo(Cache.info.filter(function (x) { return x.id === u.dataset.ubahInfo; })[0]);
      if (h) { var i = Cache.info.filter(function (x) { return x.id === h.dataset.hapusInfo; })[0]; konfirmasi('Hapus "' + i.judul + '"?', 'Informasi akan hilang dari halaman publik.', 'Hapus', function () { window.sbApi.deleteInfo(i.id).then(function () { toast('Dihapus.'); muatInfo().then(render); }).catch(function (err) { toast(err.message, 'bahaya'); }); }); }
    });
  };
  function formInfo(edit) {
    var i = edit || { jenis: 'pengumuman', tgl: hariIni(), judul: '', isi: '', jam: '', tempat: '', sematkan: false };
    modal('<form id="fInfo" novalidate><div class="modal-kepala"><h2 id="modalJudul">' + (edit ? 'Ubah Informasi' : 'Buat Pengumuman / Agenda') + '</h2><button type="button" class="ikon-btn" data-tutup>' + ikSafe('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      '<label>Jenis</label><select id="iJenis" name="jenis"><option value="pengumuman" ' + (i.jenis === 'pengumuman' ? 'selected' : '') + '>Pengumuman</option><option value="agenda" ' + (i.jenis === 'agenda' ? 'selected' : '') + '>Agenda</option></select>' +
      '<label>Tanggal</label><input id="iTgl" type="date" name="tgl" required value="' + e(i.tgl) + '">' +
      '<label>Judul</label><input id="iJudul" name="judul" required maxlength="90" value="' + e(i.judul) + '">' +
      '<label>Isi</label><textarea id="iIsi" name="isi" required>' + e(i.isi) + '</textarea>' +
      '<label>Jam (opsional)</label><input id="iJam" type="time" name="jam" value="' + e(i.jam) + '">' +
      '<label>Tempat (opsional)</label><input id="iTempat" name="tempat" value="' + e(i.tempat) + '">' +
      '<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="sematkan" style="width:20px" ' + (i.sematkan ? 'checked' : '') + '> Sematkan di paling atas</label>' +
      '</div>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ikSafe('cek') + 'Simpan</button></div></form>', function (m) {
      $('#fInfo', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target;
        if (!f.judul.value.trim() || !f.isi.value.trim()) { toast('Judul dan isi wajib diisi.', 'bahaya'); return; }
        var data = { jenis: f.jenis.value, tgl: f.tgl.value, judul: f.judul.value.trim(), isi: f.isi.value.trim(), jam: f.jam.value, tempat: f.tempat.value.trim(), sematkan: f.sematkan.checked, created_by: App.user && App.user.id };
        if (edit) { data.id = i.id; }
        window.sbApi.saveInfo(data).then(function () { tutupModal(); toast('Tersimpan & tampil di halaman publik.'); muatInfo().then(render); }).catch(function (err) { toast(err.message, 'bahaya'); });
      });
    });
  }

  HAL.surat = function () {
    return kepalaHal('Surat Pengantar', 'Nomor otomatis · siap cetak A4') + '<div class="kosong">' + ikSafe('surat') + '<p>Fitur surat pengantar akan segera tersedia dalam versi Supabase.</p></div>';
  };

  // ========== 13. Mulai ==========
  function mulai() {
    try {
      if (!window.SB) {
        $('#isi').innerHTML = '<div style="text-align:center;padding:40px"><div style="font-size:24px;color:var(--bahaya)">⚠</div><p style="color:var(--redup);margin-top:12px">Supabase client belum dimuat.</p><p style="font-size:13px;color:var(--redup)">Pastikan <code>supabase.js</code> dan <code>@supabase/supabase-js</code> tersedia di <code>index.html</code>.</p></div>';
        return;
      }
      if (window.SUPABASE_CONFIGURED === false) {
        $('#isi').innerHTML = '<div style="text-align:center;padding:48px 16px"><div style="font-size:24px;color:var(--bahaya)">⚠</div><h2 style="margin:16px 0 8px">Supabase belum dikonfigurasi</h2><p style="color:var(--redup);max-width:480px;margin:0 auto 16px">Buka <code>supabase.js</code> dan ganti <code>SUPABASE_URL</code> dan <code>SUPABASE_ANON_KEY</code> dengan nilai asli dari dasbor Supabase (Settings &gt; API). Setelah itu jalankan <code>supabase/schema.sql</code> di SQL Editor Supabase.</p><p style="font-size:12px;color:var(--redup)">Halaman publik akan tampil dengan data kosong hingga dikonfigurasi.</p></div>';
        render();
        return;
      }
      initAuth();
      // Muat semua data awal (Supabase)
      Promise.all([muatPengaturan(), muatPengurus(), muatKK(), muatAnggota(), muatKas(), muatIuran(), muatInfo(), muatSurat(), muatKegiatan(), muatMutasi()]).then(function () {
        render();
      }).catch(function (err) {
        toast('Gagal memuat data awal: ' + (err.message || err), 'bahaya');
        render();
      });
      window.addEventListener('hashchange', function () { if (modalEl.open) tutupModal(); render(); });
      window.addEventListener('afterprint', function () { $('#cetak').innerHTML = ''; });
    } catch (err) {
      $('#isi').innerHTML = '<div style="text-align:center;padding:40px"><div style="font-size:24px;color:var(--bahaya)">⚠</div><p style="color:var(--redup);margin-top:12px">Error memuat aplikasi: ' + e((err && err.message) || String(err)) + '</p></div>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
