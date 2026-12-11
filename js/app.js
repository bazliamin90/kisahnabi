/*
 * Kisah Para Nabi – aplikasi ulang kaji (laman statik, tiada pelayan).
 * Data setiap bab berada dalam data/*.js dan didaftarkan melalui KPN.daftarBab().
 */
(function () {
  'use strict';

  var PAUTAN_BUKU = 'https://drive.google.com/file/d/1qGwRCHnjw-ROOX7dreGyHMZ8xOeMT7vm/view?usp=sharing'; // buku asal (PDF)
  var MANIFEST = window.KPN_MANIFEST || { bab: [] };
  var IKON = window.KPN_IKON || {};
  var BAB = {};               // data bab yang telah dimuatkan, ikut id
  var GAGAL = {};             // fail data yang gagal dimuatkan
  var petaAktif = [];         // contoh peta Leaflet untuk dibersihkan

  window.KPN = {
    daftarBab: function (d) { if (d && d.id) BAB[d.id] = d; }
  };

  /* ---------------- Utiliti ---------------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hlm(h) { return h ? '<span class="hlm" title="Halaman bercetak buku">hlm. ' + esc(h) + '</span>' : ''; }
  function ambil(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function simpan(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function kocok(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function normal(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`ʼ]/g, ''); }
  function meta(id) { for (var i = 0; i < MANIFEST.bab.length; i++) if (MANIFEST.bab[i].id === id) return MANIFEST.bab[i]; return null; }
  function ikon(nama) { return IKON[nama] || IKON.buku || ''; }
  function babSiap() { return MANIFEST.bab.filter(function (m) { return m.siap && BAB[m.id]; }); }

  var dibaca = ambil('kpn-dibaca', {});
  var skor = ambil('kpn-skor', {});

  /* ---------------- Muat data ---------------- */
  function muatSkrip(src) {
    return new Promise(function (ok) {
      var s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = function () { ok(true); };
      s.onerror = function () { ok(false); };
      document.body.appendChild(s);
    });
  }
  function muatSemua() {
    var siap = MANIFEST.bab.filter(function (m) { return m.siap && m.fail; });
    return Promise.all(siap.map(function (m) {
      return muatSkrip(m.fail).then(function (ok) { if (!ok) GAGAL[m.id] = true; });
    }));
  }

  /* ---------------- Tema & menu ---------------- */
  $('#btn-tema').addEventListener('click', function () {
    var t = document.documentElement.getAttribute('data-tema') === 'gelap' ? 'cerah' : 'gelap';
    document.documentElement.setAttribute('data-tema', t);
    try { localStorage.setItem('kpn-tema', t); } catch (e) { }
  });
  $('#btn-menu').addEventListener('click', function () {
    var n = $('#nav'); var buka = n.classList.toggle('buka');
    this.setAttribute('aria-expanded', buka ? 'true' : 'false');
  });

  /* ---------------- Penghala ---------------- */
  function laluan() {
    var h = location.hash.replace(/^#/, '') || '/';
    var q = {};
    var i = h.indexOf('?');
    if (i > -1) { h.slice(i + 1).split('&').forEach(function (p) { var kv = p.split('='); q[kv[0]] = decodeURIComponent(kv[1] || ''); }); h = h.slice(0, i); }
    return { bahagian: h.split('/').filter(Boolean), q: q };
  }
  function bersihPeta() { petaAktif.forEach(function (m) { try { m.remove(); } catch (e) { } }); petaAktif = []; }

  function papar() {
    bersihPeta();
    var r = laluan(); var b = r.bahagian; var main = $('#utama');
    $('#nav').classList.remove('buka'); $('#btn-menu').setAttribute('aria-expanded', 'false');
    var navKey = '#/' + (b[0] && b[0] !== 'bab' ? b[0] : '');
    $$('#nav a').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('href') === navKey); });
    document.documentElement.style.removeProperty('--c');

    if (!b.length) paparUtama(main);
    else if (b[0] === 'bab') paparBab(main, b[1], r.q);
    else if (b[0] === 'salasilah') paparSalasilah(main);
    else if (b[0] === 'peta') paparPeta(main);
    else if (b[0] === 'jadual') paparJadual(main);
    else if (b[0] === 'kuiz') paparKuizGabungan(main);
    else if (b[0] === 'cari') paparCari(main, r.q.q || '');
    else if (b[0] === 'tentang') paparTentang(main);
    else main.innerHTML = '<div class="kad"><h1>Halaman tidak dijumpai</h1><p><a href="#/">Kembali ke laman utama</a></p></div>';

    if (!(b[0] === 'bab' && r.q.s)) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', papar);
  // Ketinggian bar atas untuk tab bab yang melekat
  function ukurAtas() { var t = document.querySelector('.topbar'); if (t) document.documentElement.style.setProperty('--tinggi-atas', t.offsetHeight + 'px'); }
  window.addEventListener('resize', ukurAtas); window.addEventListener('load', ukurAtas); ukurAtas();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ukurAtas);

  /* ---------------- Laman utama ---------------- */
  function landskap() {
    // Landskap seni piksel: viewBox 160x40, setiap unit = satu piksel.
    var W = 160, r = '';
    function kotak(x, y, w, h, warna, op) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + warna + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
    function grid(baris, x0, y0, warna) {
      var o = '';
      baris.forEach(function (b, y) { for (var x = 0; x < b.length; x++) if (b[x] === '#') o += kotak(x0 + x, y0 + y, 1, 1, warna); });
      return o;
    }
    // bintang
    [[8, 3], [22, 8], [37, 2], [55, 6], [71, 3], [92, 9], [104, 2], [118, 6], [146, 4], [152, 12], [14, 13], [64, 12]].forEach(function (p, i) {
      r += kotak(p[0], p[1], 1, 1, '#fff3d6', i % 3 ? '.6' : '.95');
    });
    // bulan sabit
    r += grid(['..###', '.##..', '##...', '##...', '##...', '.##..', '..###'], 128, 3, '#ffe3a6');
    // bukit pasir berlapis (lajur bertangga)
    var lapis = [
      { warna: '#a8623a', asas: 26, amp: 4, f: 0.045, fasa: 0 },
      { warna: '#7a4428', asas: 31, amp: 3, f: 0.07, fasa: 2 },
      { warna: '#4e2c1c', asas: 36, amp: 1.5, f: 0.05, fasa: 4 }
    ];
    lapis.forEach(function (l) {
      for (var x = 0; x < W; x += 2) {
        var y = Math.round(l.asas + Math.sin(x * l.f + l.fasa) * l.amp);
        r += kotak(x, y, 2, 40 - y, l.warna);
      }
    });
    // pokok kurma
    r += grid([
      '..##...##..',
      '.#..#.#..#.',
      '#....###...#',
      '...##.#.##.',
      '..#...#...#',
      '......#....',
      '......#....',
      '.......#...',
      '.......#...',
      '.......#...',
      '......##...'
    ], 18, 23, '#2e1a10');
    // unta (siluet haiwan)
    r += grid([
      '..........##',
      '.........###',
      '....##....#.',
      '...####..##.',
      '..#########.',
      '..########..',
      '..#.#..#.#..',
      '..#.#..#.#..',
      '..#.#..#.#..'
    ], 62, 25, '#2e1a10');
    // khemah
    r += grid([
      '.....#.....',
      '....###....',
      '...##.##...',
      '..##...##..',
      '.##.....##.',
      '###########'
    ], 112, 29, '#2e1a10');
    return '<svg class="landskap" viewBox="0 0 160 40" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }

  function paparUtama(main) {
    var semua = MANIFEST.bab;
    var siap = babSiap();
    var jumDibaca = siap.filter(function (m) { return dibaca[m.id]; }).length;
    var peratus = siap.length ? Math.round(jumDibaca / semua.length * 100) : 0;

    var h = '<section class="hero">' +
      '<div class="arab-besar" lang="ar">قصص الأنبياء</div>' +
      '<h1>Kisah Para Nabi</h1>' +
      '<p>Nota ulang kaji interaktif berdasarkan kitab <i>Kisah Para Nabi</i> karya Ibnu Katsir, daripada Nabi Adam a.s. hingga Nabi Isa a.s. Setiap isi disertakan nombor halaman bercetak untuk semakan.</p>' +
      '<p class="hero-kredit">Diringkaskan oleh <b>Bazli Aminuddin</b></p>' +
      '<p class="hero-pautan"><a class="btn btn-buku" href="' + PAUTAN_BUKU + '" target="_blank" rel="noopener">📖 Baca buku asal (PDF)</a></p>' +
      '<div class="kemajuan"><span>Kemajuan: <b>' + jumDibaca + '</b> / ' + semua.length + ' bab dibaca</span><span class="bar"><i style="width:' + peratus + '%"></i></span></div>' +
      landskap() + '</section>';

    h += '<nav class="pantas" aria-label="Pautan pantas">' +
      '<a class="kad" href="#/salasilah"><span class="i">' + ikon('pokok') + '</span>Salasilah</a>' +
      '<a class="kad" href="#/peta"><span class="i">' + ikon('khemah') + '</span>Peta Besar</a>' +
      '<a class="kad" href="#/jadual"><span class="i">' + ikon('skrol') + '</span>Jadual Perbandingan</a>' +
      '<a class="kad" href="#/kuiz"><span class="i">' + ikon('bintang') + '</span>Kuiz Gabungan</a>' +
      '</nav>';

    h += '<section class="seksyen"><h2>Garis Masa Para Nabi & Bab Buku</h2>' +
      '<p class="muted">Ikut susunan buku. Bab yang belum siap ditunjukkan dengan warna pudar dan akan ditambah batch demi batch.</p>' +
      '<ol class="gm-utama">';
    semua.forEach(function (m) {
      var ada = m.siap && BAB[m.id];
      var cls = 'gm-item' + (ada ? '' : ' belum') + (dibaca[m.id] ? ' dibaca' : '');
      var tag = ada ? 'a' : 'div';
      h += '<li class="' + cls + '" style="--c:' + m.warna + '">' +
        '<span class="gm-ikon">' + ikon(m.ikon) + '</span>' +
        '<' + tag + ' class="gm-kad kad"' + (ada ? ' href="#/bab/' + m.id + '"' : '') + '>' +
        (m.arab ? '<span class="arab" lang="ar">' + esc(m.arab) + '</span>' : '') +
        '<h3>' + esc(m.tajuk) + (m.jenis === 'umum' ? '<span class="label umum">Bab umum</span>' : '') + '</h3>' +
        '<div class="meta">Bab ' + m.no + ' · hlm. ' + esc(m.hlm) + (ada ? (dibaca[m.id] ? ' · ✓ Sudah dibaca' : '') : ' · Akan datang (Batch ' + m.batch + ')') + (GAGAL[m.id] ? ' · ⚠ fail data gagal dimuatkan' : '') + '</div>' +
        '</' + tag + '></li>';
    });
    h += '</ol>' +
      '<p class="muted" style="margin-top:18px">Nota: Buku ini bermula dengan Nabi Adam a.s. dan berakhir dengan Nabi Isa a.s. Menurut Pendahuluan buku, kisah Nabi Muhammad s.a.w. tidak dimuatkan kerana Ibnu Katsir menulisnya dalam kitab yang berasingan ' + hlm('xxiv, xxvii') + '.</p>' +
      '</section>';
    main.innerHTML = h;
  }

  /* ---------------- Halaman bab ---------------- */
  function paparBab(main, id, q) {
    var m = meta(id), d = BAB[id];
    if (!m) { main.innerHTML = '<div class="kad"><h1>Bab tidak dijumpai</h1><p><a href="#/">Kembali</a></p></div>'; return; }
    document.documentElement.style.setProperty('--c', m.warna);
    if (!d) {
      main.innerHTML = '<div class="bab-hero" style="--c:' + m.warna + '"><div class="arab" lang="ar">' + esc(m.arab) + '</div><h1>' + esc(m.tajuk) + '</h1><div class="meta">hlm. ' + esc(m.hlm) + '</div></div>' +
        '<div class="kad seksyen"><p>Bab ini ' + (GAGAL[id] ? 'gagal dimuatkan. Sila semak fail <code>' + esc(m.fail) + '</code>.' : 'belum siap. Ia dijadualkan dalam <b>Batch ' + m.batch + '</b>.') + '</p><a class="btn" href="#/">← Laman utama</a></div>';
      return;
    }
    var label = d.labelMukjizat || (m.jenis === 'nabi' ? 'Mukjizat & Keistimewaan' : 'Keistimewaan & Perkara Luar Biasa');
    var seksyen = [
      ['ringkasan', 'Ringkasan'], ['isi', 'Isi Penting'], ['minda', 'Peta Minda'], ['masa', 'Garis Masa'],
      ['lokasi', 'Lokasi'], ['mukjizat', 'Mukjizat & Ayat'], ['pengajaran', 'Pengajaran'], ['watak', 'Watak'],
      ['catatan', 'Catatan Ibnu Katsir'], ['kuiz', 'Kuiz'], ['kad', 'Kad Imbas']
    ];
    var sudah = !!dibaca[id];
    var senarai = babSiap(); var idx = senarai.map(function (x) { return x.id; }).indexOf(id);
    var sebelum = senarai[idx - 1], selepas = senarai[idx + 1];

    var h = '<header class="bab-hero">' +
      '<span class="ikon-hero">' + ikon(m.ikon) + '</span>' +
      (d.arab ? '<div class="arab" lang="ar">' + esc(d.arab) + '</div>' : '') +
      '<h1>' + esc(d.tajuk) + '</h1>' +
      (d.gelaran ? '<div class="gelaran">' + esc(d.gelaran) + '</div>' : '') +
      '<div class="meta">Bab ' + m.no + ' · Halaman bercetak ' + esc(d.hlm) + '</div>' +
      (d.pengenalan ? '<p>' + esc(d.pengenalan) + '</p>' : '') +
      '<div class="btn-baris"><button class="btn' + (sudah ? ' dibaca' : '') + '" id="btn-baca">' + (sudah ? '✓ Sudah dibaca' : 'Tandakan sudah baca') + '</button>' +
      '<button class="btn" data-ke="kuiz">Mula kuiz</button></div>' +
      '</header>';

    // Semua tab kelihatan (berbilang baris), dan bar melekat ringkas dengan menu "Bahagian" apabila tab tidak lagi kelihatan.
    var pautanTab = seksyen.map(function (s) { return '<a href="#" data-ke="' + s[0] + '">' + s[1] + '</a>'; }).join('');
    h += '<nav class="tab-bab" id="tab-bab" aria-label="Bahagian bab">' + pautanTab + '</nav>';
    h += '<div class="tab-lekat" id="tab-lekat" hidden><button class="btn tab-lekat-btn" id="tab-lekat-btn" aria-expanded="false" aria-controls="tab-panel">' +
      '<span aria-hidden="true">☰</span> Bahagian: <b id="tab-semasa">Ringkasan</b> <span aria-hidden="true">▾</span></button>' +
      '<nav class="tab-panel" id="tab-panel" aria-label="Pilih bahagian bab" hidden>' + pautanTab + '</nav></div>';

    // Ringkasan
    h += '<section class="seksyen kad ringkasan" id="s-ringkasan"><h2>Ringkasan</h2>' +
      d.ringkasan.map(function (r) { return '<p>' + esc(r.t) + hlm(r.h) + '</p>'; }).join('') + '</section>';
    // Isi penting
    h += '<section class="seksyen kad" id="s-isi"><h2>Isi Penting</h2><ul class="senarai-isi">' +
      d.isiPenting.map(function (r) { return '<li>' + esc(r.t) + hlm(r.h) + '</li>'; }).join('') + '</ul></section>';
    // Peta minda
    h += '<section class="seksyen kad" id="s-minda"><h2>Peta Minda</h2><div class="peta-minda-wrap">' + petaMinda(d.petaMinda, m.warna) + '</div>' +
      '<p class="nota-tambahan">Leret ke kiri/kanan jika skrin kecil.</p></section>';
    // Garis masa
    h += '<section class="seksyen kad" id="s-masa"><h2>Garis Masa Peristiwa</h2><ol class="gm-bab">' +
      d.garisMasa.map(function (g, i) { return '<li data-n="' + (i + 1) + '"><h3>' + esc(g.tajuk) + hlm(g.h) + '</h3><p>' + esc(g.t) + '</p></li>'; }).join('') + '</ol></section>';
    // Lokasi
    h += '<section class="seksyen kad" id="s-lokasi"><h2>Lokasi</h2>';
    if (d.lokasi && d.lokasi.length) {
      h += '<div class="peta-kecil" id="peta-bab" role="region" aria-label="Peta lokasi"></div>' +
        '<ul class="senarai-isi" style="margin-top:10px">' + d.lokasi.map(function (l) { return '<li><b>' + esc(l.nama) + '</b>: ' + esc(l.t) + hlm(l.h) + (l.anggaran ? ' <span class="tanda-tambahan">kedudukan anggaran</span>' : '') + '</li>'; }).join('') + '</ul>' +
        '<p class="nota-tambahan"><span class="tanda-tambahan">Maklumat tambahan</span> Nama tempat diambil daripada buku. Kedudukan pada peta (koordinat) ialah maklumat tambahan untuk membantu gambaran, bukan daripada buku.</p>';
    } else {
      h += '<p>' + esc(d.lokasiNota || 'Tiada lokasi di bumi disebut dalam bab ini.') + '</p>';
    }
    h += '</section>';
    // Mukjizat & ayat
    h += '<section class="seksyen" id="s-mukjizat"><div class="grid-2">' +
      '<div class="kad"><h2 style="margin-top:0">' + esc(label) + '</h2><ul class="senarai-isi">' +
      (d.mukjizat || []).map(function (r) { return '<li>' + esc(r.t) + hlm(r.h) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="kad"><h2 style="margin-top:0">Ayat Al-Quran Berkaitan</h2><p class="nota-tambahan" style="margin-top:0">Rujukan surah dan ayat seperti yang disebut dalam buku.</p><div class="ayat-senarai">' +
      (d.ayat || []).map(function (a) { return '<div class="ayat"><b>' + esc(a.s) + ': ' + esc(a.a) + '</b><span>' + esc(a.topik) + hlm(a.h) + '</span></div>'; }).join('') +
      '</div></div></div></section>';
    // Pengajaran
    h += '<section class="seksyen kad" id="s-pengajaran"><h2>Pengajaran / Iktibar</h2><ul class="senarai-isi">' +
      d.pengajaran.map(function (r) { return '<li>' + esc(r.t) + hlm(r.h) + '</li>'; }).join('') + '</ul></section>';
    // Watak
    h += '<section class="seksyen kad" id="s-watak"><h2>Watak Penting</h2><div class="watak-grid">' +
      d.watak.map(function (w) { return '<div class="watak"><b>' + esc(w.nama) + '</b><span>' + esc(w.peranan) + hlm(w.h) + '</span></div>'; }).join('') + '</div></section>';
    // Catatan Ibnu Katsir
    if (d.catatan && d.catatan.length) {
      h += '<section class="seksyen kad catatan" id="s-catatan"><h2>Catatan Ibnu Katsir</h2>' +
        '<span class="lencana">Riwayat lemah / Israiliyyat</span>' +
        '<p class="muted" style="margin-top:4px">Penilaian Ibnu Katsir sendiri (dan nota pentahqiq jika dinyatakan) terhadap riwayat dalam bab ini.</p><ul class="senarai-isi">' +
        d.catatan.map(function (r) { return '<li>' + esc(r.t) + hlm(r.h) + '</li>'; }).join('') + '</ul></section>';
    } else {
      h += '<span id="s-catatan"></span>';
    }
    // Kuiz
    h += '<section class="seksyen kad" id="s-kuiz"><h2>Kuiz (' + d.kuiz.length + ' soalan)</h2><div id="kuiz-bab"></div></section>';
    // Kad imbas
    h += '<section class="seksyen kad" id="s-kad"><h2>Kad Imbas</h2><div id="kad-bab"></div></section>';
    // Navigasi
    h += '<nav class="btn-baris" style="justify-content:space-between">' +
      (sebelum ? '<a class="btn" href="#/bab/' + sebelum.id + '">← ' + esc(sebelum.tajuk) + '</a>' : '<a class="btn" href="#/">← Laman utama</a>') +
      (selepas ? '<a class="btn" href="#/bab/' + selepas.id + '">' + esc(selepas.tajuk) + ' →</a>' : '') + '</nav>';

    main.innerHTML = h;

    // Interaksi
    $('#btn-baca').addEventListener('click', function () {
      dibaca[id] = !dibaca[id]; if (!dibaca[id]) delete dibaca[id];
      simpan('kpn-dibaca', dibaca);
      this.classList.toggle('dibaca', !!dibaca[id]);
      this.textContent = dibaca[id] ? '✓ Sudah dibaca' : 'Tandakan sudah baca';
    });
    $$('[data-ke]', main).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); tutupPanelTab();
        tabDipilih = this.getAttribute('data-ke');
        var t = $('#s-' + tabDipilih); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    $('#tab-lekat-btn').addEventListener('click', function () {
      var p = $('#tab-panel'), buka = p.hidden; p.hidden = !buka; this.setAttribute('aria-expanded', buka ? 'true' : 'false');
    });
    semakTab();
    if (d.lokasi && d.lokasi.length) buatPeta('peta-bab', d.lokasi.map(function (l) { return Object.assign({ warna: m.warna, bab: d.tajuk }, l); }), false);
    kuiz($('#kuiz-bab'), d.kuiz.map(function (k) { return Object.assign({ bab: id }, k); }), { simpanSkor: id });
    kadImbas($('#kad-bab'), d.kad);
    if (q && q.s) { var t = $('#s-' + q.s); if (t) setTimeout(function () { t.scrollIntoView({ block: 'start' }); }, 60); }
  }

  /* ---------------- Peta minda (SVG) ---------------- */
  function balut(teks, maks) {
    var kata = String(teks).split(/\s+/), baris = [], kini = '';
    kata.forEach(function (k) {
      if ((kini + ' ' + k).trim().length > maks && kini) { baris.push(kini); kini = k; }
      else kini = (kini + ' ' + k).trim();
    });
    if (kini) baris.push(kini);
    return baris;
  }
  function petaMinda(pm, warna) {
    if (!pm) return '';
    var W = 1060, H = 780, cx = 530, cy = 390, rx = 365, ry = 270, bw = 236;
    var n = pm.cabang.length;
    var garis = '', kotak = '';
    pm.cabang.forEach(function (c, i) {
      var sudut = -Math.PI / 2 + i * 2 * Math.PI / n;
      var x = cx + rx * Math.cos(sudut), y = cy + ry * Math.sin(sudut);
      var baris = [];
      c.item.forEach(function (it) { balut(it, 30).forEach(function (b, bi) { baris.push((bi === 0 ? '• ' : '  ') + b); }); });
      var bh = 40 + baris.length * 19;
      var bx = Math.max(6, Math.min(W - bw - 6, x - bw / 2)), by = Math.max(6, Math.min(H - bh - 6, y - bh / 2));
      // garisan bersiku (gaya piksel)
      garis += '<path d="M' + cx + ' ' + cy + ' H ' + Math.round(x) + ' V ' + Math.round(y) + '" stroke="' + warna + '" stroke-width="4" fill="none" stroke-dasharray="8 4" opacity=".6"/>';
      kotak += '<g><rect x="' + (bx + 6) + '" y="' + (by + 6) + '" width="' + bw + '" height="' + bh + '" style="fill:var(--bayang-piksel)"/>' +
        '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" style="fill:var(--kad);stroke:var(--sempadan)" stroke-width="3"/>' +
        '<rect x="' + (bx + 1.5) + '" y="' + (by + 1.5) + '" width="' + (bw - 3) + '" height="29" fill="' + warna + '"/>' +
        '<text x="' + (bx + bw / 2) + '" y="' + (by + 21) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">' + esc(c.label) + '</text>' +
        baris.map(function (b, bi) { return '<text x="' + (bx + 12) + '" y="' + (by + 50 + bi * 19) + '" font-size="13.5" style="fill:var(--teks)" xml:space="preserve">' + esc(b) + '</text>'; }).join('') +
        '</g>';
    });
    var pusat = balut(pm.pusat, 14);
    return '<svg class="peta-minda" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges" role="img" aria-label="Peta minda ' + esc(pm.pusat) + '">' + garis +
      '<rect x="' + (cx - 84) + '" y="' + (cy - 70) + '" width="180" height="152" style="fill:var(--bayang-piksel)"/>' +
      '<path d="M' + (cx - 78) + ' ' + (cy - 76) + 'h156v6h6v140h-6v6h-156v-6h-6v-140h6z" fill="' + warna + '" style="stroke:var(--sempadan)" stroke-width="3"/>' +
      '<rect x="' + (cx - 70) + '" y="' + (cy - 62) + '" width="140" height="124" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="6 6"/>' +
      pusat.map(function (p, i) { return '<text x="' + cx + '" y="' + (cy + 7 - (pusat.length - 1) * 12 + i * 24) + '" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">' + esc(p) + '</text>'; }).join('') +
      kotak + '</svg>';
  }

  /* ---------------- Peta (Leaflet) ---------------- */
  function buatPeta(elId, titik, besar) {
    var el = document.getElementById(elId);
    if (!el) return;
    if (!window.L) { el.innerHTML = '<p style="padding:14px">Peta tidak dapat dimuatkan (perlukan sambungan Internet). Senarai lokasi tetap dipaparkan di bawah.</p>'; el.style.height = 'auto'; return; }
    var peta = L.map(el, { scrollWheelZoom: false, tap: true });
    petaAktif.push(peta);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; penyumbang <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(peta);
    var batas = [];
    titik.forEach(function (t) {
      var mk = L.marker([t.lat, t.lng], { icon: L.divIcon({ className: 'penanda-piksel', html: '<span style="background:' + t.warna + '"></span>', iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -10] }) }).addTo(peta);
      mk.bindPopup('<b>' + esc(t.nama) + '</b><br><small>' + esc(t.bab) + '</small><br>' + esc(t.t) + '<br><small>hlm. ' + esc(t.h) + (t.anggaran ? ' · kedudukan anggaran' : '') + '</small>' +
        (besar && t.id ? '<br><a href="#/bab/' + t.id + '?s=lokasi">Buka bab →</a>' : ''));
      batas.push([t.lat, t.lng]);
    });
    if (batas.length === 1) peta.setView(batas[0], 6); else peta.fitBounds(batas, { padding: [30, 30], maxZoom: 7 });
    setTimeout(function () { peta.invalidateSize(); }, 200);
  }

  /* ---------------- Kuiz ---------------- */
  function kuiz(bekas, soalan, opsyen) {
    opsyen = opsyen || {};
    var senarai = soalan.map(function (s) {
      var p = s.p.map(function (teks, i) { return { teks: teks, betul: i === s.j }; });
      return Object.assign({}, s, { pilihan: kocok(p) });
    });
    if (opsyen.kocok) senarai = kocok(senarai);
    var i = 0, betul = 0, jawapan = [];

    function soalanKini() {
      var s = senarai[i];
      var mb = opsyen.tunjukBab && s.bab ? ' · ' + esc((meta(s.bab) || {}).tajuk || '') : '';
      bekas.innerHTML = '<div class="kuiz-bar"><i style="width:' + (i / senarai.length * 100) + '%"></i></div>' +
        '<div class="kuiz-soalan"><div class="no">Soalan ' + (i + 1) + ' / ' + senarai.length + mb + '</div><h3>' + esc(s.s) + '</h3>' +
        '<div class="pilihan">' + s.pilihan.map(function (p, pi) { return '<button data-i="' + pi + '">' + String.fromCharCode(65 + pi) + '. ' + esc(p.teks) + '</button>'; }).join('') + '</div>' +
        '<div class="maklum-balas" aria-live="polite"></div></div>';
      $$('.pilihan button', bekas).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pi = +this.getAttribute('data-i'); var ok = s.pilihan[pi].betul;
          if (ok) betul++;
          jawapan.push({ s: s, ok: ok, dipilih: s.pilihan[pi].teks });
          $$('.pilihan button', bekas).forEach(function (b, bi) { b.disabled = true; if (s.pilihan[bi].betul) b.classList.add('betul'); });
          if (!ok) this.classList.add('salah');
          var jawabBetul = s.pilihan.filter(function (p) { return p.betul; })[0].teks;
          $('.maklum-balas', bekas).innerHTML = (ok ? '<b style="color:#2e8b57">Betul!</b> ' : '<b style="color:#c0392b">Kurang tepat.</b> Jawapan: <b>' + esc(jawabBetul) + '</b>. ') +
            'Rujuk ' + hlm(s.h) + (s.terang ? '<br>' + esc(s.terang) : '') +
            '<div class="btn-baris" style="margin-top:10px"><button class="btn utama" id="btn-seterusnya">' + (i + 1 < senarai.length ? 'Soalan seterusnya →' : 'Lihat keputusan') + '</button></div>';
          $('#btn-seterusnya', bekas).addEventListener('click', function () { i++; if (i < senarai.length) soalanKini(); else keputusan(); });
          $('#btn-seterusnya', bekas).focus({ preventScroll: true });
        });
      });
    }
    function keputusan() {
      var pct = Math.round(betul / senarai.length * 100);
      if (opsyen.simpanSkor) { var lama = skor[opsyen.simpanSkor] || 0; if (pct > lama) { skor[opsyen.simpanSkor] = pct; simpan('kpn-skor', skor); } }
      var komen = pct === 100 ? 'Cemerlang! Semua betul.' : pct >= 70 ? 'Bagus! Ulang kaji soalan yang salah.' : 'Teruskan usaha. Baca semula isi penting dan cuba lagi.';
      bekas.innerHTML = '<div class="kuiz-bar"><i style="width:100%"></i></div><p class="skor">Skor: ' + betul + ' / ' + senarai.length + ' (' + pct + '%)</p><p>' + komen +
        (opsyen.simpanSkor && skor[opsyen.simpanSkor] ? ' <span class="muted">Skor terbaik: ' + skor[opsyen.simpanSkor] + '%</span>' : '') + '</p>' +
        (jawapan.some(function (j) { return !j.ok; }) ? '<h3>Semak semula:</h3><ul class="senarai-isi">' + jawapan.filter(function (j) { return !j.ok; }).map(function (j) {
          return '<li>' + esc(j.s.s) + '<br><b>Jawapan:</b> ' + esc(j.s.p[j.s.j]) + hlm(j.s.h) + '</li>';
        }).join('') + '</ul>' : '') +
        '<div class="btn-baris" style="margin-top:12px"><button class="btn utama" id="btn-ulang">Cuba lagi</button></div>';
      $('#btn-ulang', bekas).addEventListener('click', function () { kuiz(bekas, soalan, opsyen); });
    }
    if (!senarai.length) { bekas.innerHTML = '<p>Tiada soalan.</p>'; return; }
    soalanKini();
  }

  /* ---------------- Kad imbas ---------------- */
  function kadImbas(bekas, kad) {
    if (!kad || !kad.length) { bekas.innerHTML = '<p>Tiada kad.</p>'; return; }
    var i = 0, susunan = kad.slice();
    function lukis() {
      var k = susunan[i];
      bekas.innerHTML = '<div class="kad-imbas" tabindex="0" role="button" aria-label="Kad imbas: ketik untuk terbalikkan"><div class="dalam">' +
        '<div class="muka depan">' + esc(k.d) + '<div class="petunjuk">Ketik untuk lihat jawapan</div></div>' +
        '<div class="muka belakang"><div>' + esc(k.b) + '</div><div style="margin-top:8px">' + hlm(k.h) + '</div></div></div></div>' +
        '<div class="kad-nav"><button class="btn" id="kad-sblm" aria-label="Kad sebelum">←</button><span>' + (i + 1) + ' / ' + susunan.length + '</span><button class="btn" id="kad-slps" aria-label="Kad seterusnya">→</button><button class="btn" id="kad-kocok">Rawakkan</button></div>';
      var ki = $('.kad-imbas', bekas);
      function flip() { ki.classList.toggle('flip'); }
      ki.addEventListener('click', flip);
      ki.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      $('#kad-sblm', bekas).addEventListener('click', function () { i = (i - 1 + susunan.length) % susunan.length; lukis(); });
      $('#kad-slps', bekas).addEventListener('click', function () { i = (i + 1) % susunan.length; lukis(); });
      $('#kad-kocok', bekas).addEventListener('click', function () { susunan = kocok(susunan); i = 0; lukis(); });
    }
    lukis();
  }

  /* ---------------- Navigasi bahagian bab (tab) ---------------- */
  function tutupPanelTab() {
    var p = $('#tab-panel'), b = $('#tab-lekat-btn');
    if (p) p.hidden = true;
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function semakTab() {
    var tab = $('#tab-bab'), lekat = $('#tab-lekat');
    if (!tab || !lekat) return;
    var atas = ($('.topbar') || {}).offsetHeight || 59;
    var tunjuk = tab.getBoundingClientRect().bottom < atas;
    if (lekat.hidden === tunjuk) { lekat.hidden = !tunjuk; if (!tunjuk) tutupPanelTab(); }
    // Bahagian semasa = bahagian terakhir yang bahagian atasnya sudah melepasi bar melekat
    var semasa = null, had = atas + 80;
    $$('#tab-bab a').forEach(function (a) {
      var s = $('#s-' + a.getAttribute('data-ke'));
      if (s && s.getBoundingClientRect().top <= had) semasa = a;
    });
    // Bahagian yang baru diklik (cth. Kuiz di hujung halaman yang tidak sampai ke atas skrin)
    if (tabDipilih) {
      var sp = $('#s-' + tabDipilih), ap = $('#tab-bab a[data-ke="' + tabDipilih + '"]');
      if (sp && ap && sp.getBoundingClientRect().top < window.innerHeight) semasa = ap;
    }
    var label = semasa ? semasa.textContent : 'Ringkasan', k = semasa ? semasa.getAttribute('data-ke') : '';
    var el = $('#tab-semasa');
    if (el && el.textContent !== label) el.textContent = label;
    $$('.tab-bab a, .tab-panel a').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('data-ke') === k); });
  }
  var tabDipilih = null;
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { tabDipilih = null; }, { passive: true });
  });
  window.addEventListener('scroll', semakTab, { passive: true });
  window.addEventListener('resize', semakTab);
  document.addEventListener('click', function (e) {
    var l = $('#tab-lekat');
    if (l && !l.contains(e.target)) tutupPanelTab();
  });

  /* ---------------- Salasilah ---------------- */
  function kumpulSalasilah() {
    var nod = {}, pasangan = {};
    babSiap().forEach(function (m) {
      (BAB[m.id].salasilah || []).forEach(function (n) {
        if (n.pasangan) { (pasangan[n.pasangan] = pasangan[n.pasangan] || []).push(n); return; }
        if (!nod[n.id]) nod[n.id] = Object.assign({ anak: [] }, n);
        else { ['nabi', 'bab', 'nota', 'induk'].forEach(function (k) { if (n[k] && !nod[n.id][k]) nod[n.id][k] = n[k]; }); }
      });
    });
    Object.keys(nod).forEach(function (k) { nod[k].anak = []; });
    var akar = [];
    Object.keys(nod).forEach(function (k) {
      var n = nod[k];
      if (n.induk && nod[n.induk]) nod[n.induk].anak.push(n); else akar.push(n);
    });
    return { nod: nod, akar: akar, pasangan: pasangan };
  }
  function paparSalasilah(main) {
    var data = kumpulSalasilah();
    var w = 168, hN = 54, gx = 22, gy = 64, daun = 0, maxD = 0;
    function susun(n, d) {
      n.d = d; maxD = Math.max(maxD, d);
      if (!n.anak.length) { n.x = daun * (w + gx); daun++; }
      else { n.anak.forEach(function (a) { susun(a, d + 1); }); n.x = (n.anak[0].x + n.anak[n.anak.length - 1].x) / 2; }
    }
    data.akar.forEach(function (a) { susun(a, 0); daun += .5; });
    var W = Math.max(daun * (w + gx) + 40, 320), H = (maxD + 1) * (hN + gy) + 20;
    var g = '', nodes = '';
    Object.keys(data.nod).forEach(function (k) {
      var n = data.nod[k], x = n.x + 20, y = n.d * (hN + gy) + 14;
      n.anak.forEach(function (a) {
        var ax = a.x + 20 + w / 2, ay = a.d * (hN + gy) + 14;
        g += '<path d="M' + (x + w / 2) + ' ' + (y + hN) + ' V ' + (y + hN + gy / 2) + ' H ' + ax + ' V ' + ay + '" fill="none" style="stroke:var(--teks2)" stroke-width="3" opacity=".7"/>';
      });
      var m = n.bab ? meta(n.bab) : null;
      var warna = n.nabi ? (m ? m.warna : '#7a4b1e') : null;
      var boleh = m && m.siap && BAB[m.id];
      var senaraiPas = (data.pasangan[k] || []).map(function (p) { return p.nama; });
      var pas = senaraiPas.slice(0, 2).join(', ') + (senaraiPas.length > 2 ? ' +' + (senaraiPas.length - 2) : '');
      var namaPapar = n.nama + (n.nabi ? ' a.s.' : '');
      var isi = '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + hN + '" style="fill:var(--bayang-piksel)"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hN + '" ' +
        (warna ? 'fill="' + warna + '" style="stroke:var(--sempadan)"' : 'style="fill:var(--bg2);stroke:' + (n.nota ? '#b8862b' : 'var(--sempadan)') + '"') + ' stroke-width="3"' + (n.nota ? ' stroke-dasharray="6 4"' : '') + '/>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + (pas || n.nota ? 23 : 32)) + '" text-anchor="middle" font-size="14.5" font-weight="800" ' + (warna ? 'fill="#fff"' : 'style="fill:var(--teks)"') + '>' + esc(namaPapar) + '</text>' +
        (pas ? '<text x="' + (x + w / 2) + '" y="' + (y + 42) + '" text-anchor="middle" font-size="12" ' + (warna ? 'fill="#fff"' : 'style="fill:var(--teks2)"') + '>Isteri: ' + esc(pas) + '</text>' :
          n.nota ? '<text x="' + (x + w / 2) + '" y="' + (y + 42) + '" text-anchor="middle" font-size="11.5" ' + (warna ? 'fill="#fff"' : 'style="fill:var(--teks2)"') + '>(' + esc(n.nota) + ')</text>' : '') +
        '<title>' + esc(namaPapar + (senaraiPas.length ? ' (isteri: ' + senaraiPas.join(', ') + ')' : '') + ' – hlm. ' + (n.h || '')) + '</title>';
      nodes += boleh ? '<a href="#/bab/' + m.id + '">' + isi + '</a>' : '<g>' + isi + '</g>';
    });
    main.innerHTML = '<section class="seksyen"><h2>Salasilah Para Nabi</h2>' +
      '<p class="muted">Rajah keturunan berdasarkan bab-bab yang sudah siap. Rajah ini akan bertambah setiap kali batch baharu ditambah. Ketik nama nabi untuk membuka babnya.</p>' +
      '<div class="legenda"><span><i style="background:#3f7d4e"></i>Nabi (warna bab)</span><span><i style="background:var(--bg2);border:2px solid var(--sempadan)"></i>Tokoh lain</span><span><i style="border:2px dashed #b8862b"></i>Menurut versi Ahli Kitab (dinukil dalam buku)</span></div>' +
      '<div class="salasilah-wrap"><svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges" role="img" aria-label="Rajah salasilah">' + g + nodes + '</svg></div>' +
      '<div class="kad seksyen"><h2>Sumber salasilah</h2><ul class="senarai-isi">' +
      Object.keys(data.nod).map(function (k) { var n = data.nod[k]; return '<li><b>' + esc(n.nama) + (n.nabi ? ' a.s.' : '') + '</b>' + (n.induk && data.nod[n.induk] ? ', anak ' + esc(data.nod[n.induk].nama) : '') + (n.nota ? ' (' + esc(n.nota) + ')' : '') + hlm(n.h) + '</li>'; }).join('') +
      '</ul><p class="nota-tambahan">Nasab Syits hingga Khanukh (Idris) disebut di hlm. 108–109. Mutawsyalakh dan Lamik hingga Nuh dinukil daripada kitab Ahli Kitab (hlm. 99–100), dan Ibnu Katsir menyatakan kebenarannya perlu dikaji.</p></div></section>';
  }

  /* ---------------- Peta besar ---------------- */
  function paparPeta(main) {
    var titik = [];
    babSiap().forEach(function (m) { (BAB[m.id].lokasi || []).forEach(function (l) { titik.push(Object.assign({ warna: m.warna, bab: m.tajuk, id: m.id }, l)); }); });
    main.innerHTML = '<section class="seksyen"><h2>Peta Besar Lokasi Kisah</h2>' +
      '<p class="muted">Semua lokasi daripada bab yang sudah siap. Ketik penanda untuk maklumat dan nombor halaman.</p>' +
      '<div class="peta-besar" id="peta-besar"></div>' +
      '<p class="nota-tambahan"><span class="tanda-tambahan">Maklumat tambahan</span> Nama tempat daripada buku. Koordinat peta ialah anggaran tambahan untuk gambaran dan bukan daripada buku.</p>' +
      '<div class="legenda">' + babSiap().map(function (m) { return '<span><i style="background:' + m.warna + '"></i>' + esc(m.tajuk) + '</span>'; }).join('') + '</div>' +
      '<div class="kad"><ul class="senarai-isi">' + titik.map(function (t) { return '<li style="--c:' + t.warna + '"><b>' + esc(t.nama) + '</b> (' + esc(t.bab) + '): ' + esc(t.t) + hlm(t.h) + '</li>'; }).join('') + '</ul></div></section>';
    buatPeta('peta-besar', titik, true);
  }

  /* ---------------- Jadual perbandingan ---------------- */
  function paparJadual(main) {
    var baris = '', dilihat = {};
    MANIFEST.bab.forEach(function (m) {
      if (m.jenis !== 'nabi') return;
      var d = BAB[m.id];
      var asas = m.tajuk.replace(/ – Bahagian \d+$/, '');
      if (d && d.perbandingan) {
        dilihat[asas] = true;
        var p = d.perbandingan;
        baris += '<tr style="--c:' + m.warna + '"><td><a href="#/bab/' + m.id + '">' + esc(m.tajuk) + '</a></td><td>' + esc(p.kaum) + '</td><td>' + esc(p.tempat) + '</td><td>' + esc(p.mukjizat) + '</td><td>' + esc(p.kitab) + '</td><td>' + hlm(p.h) + '</td></tr>';
      } else {
        if (d || dilihat[asas]) return; dilihat[asas] = true;
        baris += '<tr class="belum" style="--c:' + m.warna + '"><td>' + esc(asas) + '</td><td colspan="5">Akan datang (Batch ' + m.batch + ')</td></tr>';
      }
    });
    main.innerHTML = '<section class="seksyen"><h2>Jadual Perbandingan Para Nabi</h2>' +
      '<p class="muted">Ringkasan kaum, tempat, mukjizat dan kitab setiap nabi. Jika buku tidak menyebut sesuatu perkara, ia dinyatakan begitu.</p>' +
      '<div class="jadual-wrap"><table class="jadual"><thead><tr><th>Nabi</th><th>Kaum</th><th>Tempat</th><th>Mukjizat / Keistimewaan</th><th>Kitab / Suhuf</th><th>Rujukan</th></tr></thead><tbody>' + baris + '</tbody></table></div>' +
      '<p class="nota-tambahan">Leret jadual ke kiri/kanan pada skrin kecil.</p></section>';
  }

  /* ---------------- Kuiz gabungan ---------------- */
  function paparKuizGabungan(main) {
    var siap = babSiap();
    main.innerHTML = '<section class="seksyen"><h2>Kuiz Gabungan</h2>' +
      '<p class="muted">Pilih bab yang hendak diuji. Soalan akan dicampur secara rawak.</p>' +
      '<div class="pilih-bab">' + siap.map(function (m) { return '<label style="--c:' + m.warna + '"><input type="checkbox" value="' + m.id + '" checked> ' + esc(m.tajuk) + ' <span class="muted">(' + BAB[m.id].kuiz.length + ')</span></label>'; }).join('') + '</div>' +
      '<div class="btn-baris" style="align-items:center"><label for="bil">Bilangan soalan:</label> <select id="bil" class="input" style="width:auto"><option value="10">10</option><option value="20">20</option><option value="0">Semua</option></select>' +
      '<button class="btn utama" id="mula">Mula kuiz</button></div>' +
      '<div class="kad seksyen" id="kuiz-gabung" hidden></div></section>';
    $('#mula').addEventListener('click', function () {
      var pilih = $$('.pilih-bab input:checked').map(function (c) { return c.value; });
      if (!pilih.length) { alertLembut('Sila pilih sekurang-kurangnya satu bab.'); return; }
      var semua = [];
      pilih.forEach(function (id) { BAB[id].kuiz.forEach(function (k) { semua.push(Object.assign({ bab: id }, k)); }); });
      var bil = +$('#bil').value; semua = kocok(semua); if (bil) semua = semua.slice(0, bil);
      var b = $('#kuiz-gabung'); b.hidden = false;
      kuiz(b, semua, { tunjukBab: true });
      b.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  function alertLembut(msg) {
    var b = $('#kuiz-gabung'); if (b) { b.hidden = false; b.innerHTML = '<p>' + esc(msg) + '</p>'; }
  }

  /* ---------------- Carian ---------------- */
  function indeksCarian() {
    var idx = [];
    babSiap().forEach(function (m) {
      var d = BAB[m.id];
      function tambah(seksyen, kunci, teks, h) { idx.push({ id: m.id, tajuk: m.tajuk, warna: m.warna, seksyen: seksyen, kunci: kunci, teks: teks, h: h, n: normal(teks) }); }
      tambah('Tajuk', 'ringkasan', d.tajuk + ' – ' + (d.gelaran || '') + '. ' + (d.pengenalan || ''), d.hlm);
      d.ringkasan.forEach(function (r) { tambah('Ringkasan', 'ringkasan', r.t, r.h); });
      d.isiPenting.forEach(function (r) { tambah('Isi Penting', 'isi', r.t, r.h); });
      d.garisMasa.forEach(function (r) { tambah('Garis Masa', 'masa', r.tajuk + ': ' + r.t, r.h); });
      (d.lokasi || []).forEach(function (r) { tambah('Lokasi', 'lokasi', r.nama + ': ' + r.t, r.h); });
      (d.mukjizat || []).forEach(function (r) { tambah('Mukjizat', 'mukjizat', r.t, r.h); });
      (d.ayat || []).forEach(function (r) { tambah('Ayat', 'mukjizat', r.s + ': ' + r.a + ' – ' + r.topik, r.h); });
      d.pengajaran.forEach(function (r) { tambah('Pengajaran', 'pengajaran', r.t, r.h); });
      d.watak.forEach(function (r) { tambah('Watak', 'watak', r.nama + ': ' + r.peranan, r.h); });
      (d.catatan || []).forEach(function (r) { tambah('Catatan Ibnu Katsir', 'catatan', r.t, r.h); });
      (d.kad || []).forEach(function (r) { tambah('Kad Imbas', 'kad', r.d + ' – ' + r.b, r.h); });
    });
    return idx;
  }
  function serlah(teks, kata) {
    var t = esc(teks);
    kata.forEach(function (k) {
      if (k.length < 2) return;
      var re = new RegExp('(' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      t = t.replace(re, '<mark>$1</mark>');
    });
    return t;
  }
  function paparCari(main, awal) {
    var idx = indeksCarian();
    main.innerHTML = '<section class="seksyen"><h2>Cari</h2>' +
      '<input class="input" id="input-cari" type="search" placeholder="Cth: Iblis, Habil, Jumaat, langit keempat…" autocomplete="off" value="' + esc(awal) + '">' +
      '<p class="muted" id="info-cari">Carian merangkumi semua bab yang sudah siap.</p><ul class="hasil-cari" id="hasil-cari"></ul></section>';
    var inp = $('#input-cari'), tm;
    function cari() {
      var q = normal(inp.value.trim()); var hasil = $('#hasil-cari');
      if (q.length < 2) { hasil.innerHTML = ''; $('#info-cari').textContent = 'Taip sekurang-kurangnya 2 huruf.'; return; }
      var kata = q.split(/\s+/).filter(Boolean);
      var jumpa = idx.filter(function (r) { return kata.every(function (k) { return r.n.indexOf(k) > -1; }); });
      $('#info-cari').textContent = jumpa.length + ' hasil dijumpai.';
      hasil.innerHTML = jumpa.slice(0, 80).map(function (r) {
        return '<li style="--c:' + r.warna + '"><a href="#/bab/' + r.id + '?s=' + r.kunci + '"><small>' + esc(r.tajuk) + ' · ' + esc(r.seksyen) + '</small><br>' + serlah(r.teks, inp.value.trim().split(/\s+/)) + hlm(r.h) + '</a></li>';
      }).join('');
    }
    inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(cari, 150); });
    inp.focus();
    if (awal) cari();
  }

  /* ---------------- Tentang kitab ---------------- */
  function paparTentang(main) {
    main.innerHTML = '<section class="seksyen kad tentang"><h2>Tentang Kitab</h2>' +
      '<p><b>Kisah Para Nabi</b> (<i lang="ar">قصص الأنبياء</i>, <i>Qasasul Anbiya\'</i>) karya Imam Ibnu Katsir. Aplikasi ini berdasarkan edisi terjemahan Indonesia "Versi Tahqiq" oleh Prof. Dr. Abdul Hayy Al-Farmawi (Ummul Qura, 2013), yang meliputi <b>31 nabi daripada Adam hingga Isa</b>.</p>' +
      '<p class="btn-baris"><a class="btn utama" style="--c:#2a6a6a" href="' + PAUTAN_BUKU + '" target="_blank" rel="noopener">📖 Baca atau muat turun buku asal (PDF, Google Drive)</a></p>' +
      '<h3>Ringkasan ini</h3><p>Ringkasan, peta minda, kuiz dan kad imbas dalam aplikasi ini diringkaskan dan disusun oleh <b>Bazli Aminuddin</b> dalam bahasa Melayu, berpandukan halaman bercetak buku tersebut.</p>' +
      '<h3>Penulis</h3><p>Nama penuh beliau ialah Ismail bin Umar Al-Qurasyi bin Katsir, Imaduddin Abul Fida\'. Beliau berasal dari Basrah, kemudian menetap di Damsyik, dan bermazhab Syafi\'i. Beliau terkenal dengan hafalan yang kuat serta merupakan tokoh terkemuka dalam bidang sejarah, hadis dan tafsir. Antara karya beliau ialah <i>Al-Bidayah wan Nihayah</i> dan <i>Tafsir Al-Quran</i>. Beliau wafat pada bulan Syaaban 774 H. ' + hlm('xxvi–xxvii') + '</p>' +
      '<h3>Ciri kitab</h3><ul class="senarai-isi">' +
      '<li>Bermula dengan kisah Nabi Adam a.s. dan berakhir dengan Nabi Isa a.s. Kisah Nabi Muhammad s.a.w. ditulis oleh Ibnu Katsir dalam kitab yang berasingan. ' + hlm('xxiv, xxvii') + '</li>' +
      '<li>Berpandukan al-Quran dan hadis, tidak berpegang pada hadis palsu (maudhu\'), dan hanya sesekali menyebut hadis dhaif. ' + hlm('xxiv, xxvii') + '</li>' +
      '<li>Apabila menyebut riwayat Israiliyyat, Ibnu Katsir menyatakan dengan jujur bahawa ia daripada Israiliyyat supaya pembaca dapat membezakannya. ' + hlm('xxiv') + '</li>' +
      '<li>Orang pertama yang dikatakan menulis kisah para nabi ialah Wahab bin Munabbih (w. 114 H). ' + hlm('xxvii') + '</li></ul>' +
      '<h3>Kerja tahqiq (semakan) edisi ini</h3><p>Pentahqiq menambah nombor ayat dan nama surah dalam nota kaki, menjelaskan perkataan asing, nama tokoh dan tempat, serta mentakhrij hadis dan menilai perawinya. Beliau juga membahagikan kitab kepada bab dan pasal. ' + hlm('xxviii–xxix') + '</p>' +
      '<h3>Cara menggunakan aplikasi ini</h3><ul class="senarai-isi">' +
      '<li>Label <span class="hlm">hlm. 41</span> merujuk <b>nombor halaman bercetak</b> buku, bukan nombor halaman PDF.</li>' +
      '<li><b>Catatan Ibnu Katsir</b> menghimpunkan penilaian beliau tentang riwayat yang lemah atau Israiliyyat.</li>' +
      '<li><span class="tanda-tambahan">Maklumat tambahan</span> menandakan maklumat yang bukan daripada buku, contohnya koordinat peta.</li>' +
      '<li>Ayat al-Quran hanya dipaparkan sebagai rujukan surah dan nombor ayat seperti dalam buku.</li>' +
      '<li>Kemajuan bacaan dan skor kuiz disimpan dalam pelayar anda sahaja.</li></ul>' +
      '<h3>Adab visual</h3><p>Aplikasi ini tidak memaparkan wajah atau tubuh para nabi, isteri dan sahabat mereka, dan tidak melukis malaikat dalam bentuk manusia. Semua ilustrasi ialah seni piksel SVG asli: landskap, khemah, unta, pokok kurma, corak geometri Islam dan khat nama.</p>' +
      '<p class="muted">Versi data: ' + esc(MANIFEST.versi) + ' (' + esc(MANIFEST.dikemaskini) + ').</p>' +
      '<div class="btn-baris"><button class="btn" id="btn-reset">Padam kemajuan bacaan & skor</button></div></section>';
    $('#btn-reset').addEventListener('click', function () {
      dibaca = {}; skor = {}; simpan('kpn-dibaca', dibaca); simpan('kpn-skor', skor);
      this.textContent = '✓ Kemajuan telah dipadam'; this.disabled = true;
    });
  }

  /* ---------------- Mula ---------------- */
  muatSemua().then(papar);
})();
