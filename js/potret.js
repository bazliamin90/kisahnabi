/* Kunci potret (Batch 18d)
 * - Suis "Kunci potret" dalam menu, disimpan dalam localStorage 'kpn-potret' ('1' hidup / '0' mati). Lalai: hidup.
 * - Hanya berkesan pada telefon (skrin sentuh yang rendah dalam mod melintang); tablet & komputer tidak terjejas.
 * - Kunci sebenar melalui screen.orientation.lock('portrait') apabila dibenarkan (biasanya aplikasi yang dipasang pada Android).
 * - Sandaran (iPhone / tab pelayar biasa): skrin seni piksel "Sila pusingkan telefon ke menegak" ditunjukkan melalui CSS,
 *   dan kedudukan bacaan dipulihkan apabila telefon kembali menegak.
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var mq = window.matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');
  function hidup() { return html.getAttribute('data-potret') !== '0'; }
  function setHidup(on) {
    html.setAttribute('data-potret', on ? '1' : '0');
    try { localStorage.setItem('kpn-potret', on ? '1' : '0'); } catch (e) { }
    kemasSuis(); cubaKunci();
  }

  // Kunci sebenar (jika pelayar membenarkan)
  function cubaKunci() {
    var so = screen.orientation;
    if (!so || !so.lock) return;
    if (hidup()) { try { so.lock('portrait').catch(function () { }); } catch (e) { } }
    else if (so.unlock) { try { so.unlock(); } catch (e) { } }
  }

  // Skrin sandaran
  var lapis = document.createElement('div');
  lapis.className = 'kunci-potret'; lapis.id = 'kunci-potret';
  lapis.setAttribute('role', 'alertdialog'); lapis.setAttribute('aria-labelledby', 'kp-tajuk');
  lapis.innerHTML = '<div class="kp-isi">' +
    '<svg class="kp-telefon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
    '<path fill="currentColor" d="M5 1h6v1h1v12h-1v1H5v-1H4V2h1zM5 3v9h6V3zM7 13h2v1H7z"/></svg>' +
    '<p class="kp-tajuk" id="kp-tajuk">Sila pusingkan telefon ke menegak</p>' +
    '<p class="kp-nota">Kunci potret sedang hidup. Anda akan kembali ke tempat yang sama selepas telefon dipusingkan.</p>' +
    '<button type="button" class="btn" id="kp-matikan">Matikan kunci potret</button></div>';
  document.body.appendChild(lapis);
  document.getElementById('kp-matikan').addEventListener('click', function () { setHidup(false); });

  // Suis dalam menu
  var nav = document.getElementById('nav');
  var suis = document.createElement('button');
  suis.type = 'button'; suis.className = 'suis-potret'; suis.id = 'suis-potret';
  suis.setAttribute('role', 'switch');
  nav.appendChild(suis);
  function kemasSuis() {
    var on = hidup();
    suis.setAttribute('aria-checked', on ? 'true' : 'false');
    suis.innerHTML = '<span class="sp-ikon" aria-hidden="true"><svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" d="M5 1h6v1h1v12h-1v1H5v-1H4V2h1zM5 3v9h6V3zM7 13h2v1H7z"/></svg></span>' +
      '<span class="sp-label">Kunci potret</span><span class="sp-togol"><i></i></span><span class="sp-status">' + (on ? 'Hidup' : 'Mati') + '</span>';
  }
  suis.addEventListener('click', function (e) { e.stopPropagation(); setHidup(!hidup()); });
  kemasSuis();

  // Simpan kedudukan bacaan semasa menegak, dan pulihkan selepas kembali menegak
  var sauh = null, tm;
  function dilindungi() { return hidup() && mq.matches; }
  function rakamSauh() {
    if (dilindungi()) return;
    var atas = ((document.querySelector('.topbar') || {}).offsetHeight || 59) + 8;
    var x = Math.round(window.innerWidth / 2), y = Math.min(window.innerHeight / 2, atas + 90);
    var calon = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    var el = calon.filter(function (e) { return e && e !== document.body && e !== html && !e.closest('.topbar, .tab-lekat, .toast, .btn-atas, .kunci-potret, .dialog-latar'); })[0];
    if (el) sauh = { el: el, y: el.getBoundingClientRect().top };
  }
  window.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(rakamSauh, 200); }, { passive: true });
  window.addEventListener('hashchange', function () { sauh = null; });
  function bilaBerubah() {
    html.classList.toggle('potret-dilindungi', dilindungi());
    if (!dilindungi() && sauh && document.contains(sauh.el)) {
      var s = sauh;
      requestAnimationFrame(function () {
        window.scrollTo({ top: window.scrollY + s.el.getBoundingClientRect().top - s.y, behavior: 'instant' });
      });
    }
  }
  if (mq.addEventListener) mq.addEventListener('change', bilaBerubah); else if (mq.addListener) mq.addListener(bilaBerubah);
  window.addEventListener('pageshow', cubaKunci);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) cubaKunci(); });
  setTimeout(rakamSauh, 1500);
  bilaBerubah(); cubaKunci();
})();
