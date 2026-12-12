/* Pasang ke peranti (PWA), butang kembali ke atas dan pekerja servis. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Kembali ke atas ---------- */
  var atas = $('#btn-atas');
  function semakAtas() { atas.hidden = window.scrollY < 400; }
  window.addEventListener('scroll', semakAtas, { passive: true });
  window.addEventListener('hashchange', function () { setTimeout(semakAtas, 50); });
  atas.addEventListener('click', function () {
    var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: kurang ? 'auto' : 'smooth' });
    var u = $('#utama'); if (u) u.focus({ preventScroll: true });
  });
  semakAtas();

  /* ---------- Pekerja servis (luar talian) ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').then(function (r) { r.update(); }).catch(function () { }); });
    // Apabila versi baharu aplikasi mengambil alih, muat semula sekali supaya fail baharu digunakan
    var adaPengawal = !!navigator.serviceWorker.controller, dimuatSemula = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!adaPengawal || dimuatSemula) return; dimuatSemula = true; location.reload();
    });
  }

  /* ---------- Pasang ke peranti ---------- */
  var btn = $('#btn-pasang'), dialog = $('#dialog-pasang'), isi = $('#dialog-pasang-isi');
  var gesaan = null;
  var ua = navigator.userAgent || '';
  var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function sudahDipasang() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  if (!sudahDipasang()) btn.hidden = false;

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); gesaan = e; btn.hidden = false; });
  window.addEventListener('appinstalled', function () { gesaan = null; btn.hidden = true; });

  function bukaDialog(html) {
    isi.innerHTML = html; dialog.hidden = false;
    $('#dialog-pasang-tutup').focus();
  }
  function tutupDialog() { dialog.hidden = true; btn.focus(); }
  $('#dialog-pasang-tutup').addEventListener('click', tutupDialog);
  dialog.addEventListener('click', function (e) { if (e.target === dialog) tutupDialog(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dialog.hidden) tutupDialog(); });

  btn.addEventListener('click', function () {
    if (gesaan) {
      gesaan.prompt();
      gesaan.userChoice.then(function (p) { if (p && p.outcome === 'accepted') btn.hidden = true; gesaan = null; });
      return;
    }
    if (iOS) {
      bukaDialog('<p>Di iPhone atau iPad, gunakan pelayar <b>Safari</b>:</p><ol>' +
        '<li>Ketik butang <b>Kongsi</b> (petak dengan anak panah ke atas) di bahagian bawah atau atas skrin.</li>' +
        '<li>Leret ke bawah dan pilih <b>Tambah ke Skrin Utama</b> (<i>Add to Home Screen</i>).</li>' +
        '<li>Ketik <b>Tambah</b>. Ikon Kisah Para Nabi akan muncul di skrin utama.</li></ol>');
    } else {
      bukaDialog('<p>Pelayar ini belum menawarkan pemasangan automatik. Cuba cara berikut:</p><ul>' +
        '<li><b>Android (Chrome):</b> ketik menu <b>⋮</b>, kemudian <b>Pasang aplikasi</b> atau <b>Tambah ke skrin utama</b>.</li>' +
        '<li><b>Komputer (Chrome/Edge):</b> klik ikon pasang di hujung bar alamat, atau menu <b>⋮</b> &gt; <b>Pasang Kisah Para Nabi</b>.</li>' +
        '<li><b>iPhone/iPad:</b> buka laman ini dalam Safari, ketik <b>Kongsi</b>, kemudian <b>Tambah ke Skrin Utama</b>.</li></ul>' +
        '<p class="muted">Pemasangan memerlukan laman dibuka melalui alamat web (contohnya GitHub Pages), bukan fail di komputer.</p>');
    }
  });
})();
