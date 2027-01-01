/* =====================================================================
   HERO — CANLI YAPIM SAHNESİ
   Portföydeki gerçek projeler sırayla "kurulur":
   adres yazılır → iskelet çizilir → tasarım taranarak açılır → yayında.
   Proje listesi js/projects.js içindeki PROJELER dizisinden gelir;
   görseli olan ve heroDisi işaretli olmayan ilk 5 proje kullanılır.
   ===================================================================== */
(function () {
  'use strict';

  var bld = document.getElementById('bld');
  if (!bld) return;

  var urlEl   = document.getElementById('bldUrl');
  var shot    = document.getElementById('bldShot');
  var nameEl  = document.getElementById('bldName');
  var catEl   = document.getElementById('bldCat');
  var countEl = document.getElementById('bldCount');
  var steps   = Array.prototype.slice.call(document.querySelectorAll('#bldSteps li'));

  // heroDisi işaretli kayıtlar (ör. pazaryeri mağaza yönetimi) bu sahneye
  // girmez: 'iskelet -> tasarim -> yayinda' anlatisi yalnizca bizim
  // kurdugumuz siteler icin dogru.
  var list = (window.PROJELER || [])
    .filter(function (p) { return p && p.gorsel && !p.heroDisi; })
    .slice(0, 5);
  if (!list.length) return;

  // görselleri önceden yükle
  list.forEach(function (p) { var im = new Image(); im.src = p.gorsel; });

  var host = function (p) {
    return String(p.baglanti || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || 'imgedijital.com';
  };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var setInfo = function (i) {
    var p = list[i];
    nameEl.textContent = p.baslik;
    catEl.textContent  = p.kategori || '';
    countEl.textContent = pad(i + 1) + ' / ' + pad(list.length);
    shot.src = p.gorsel;
  };
  var setStep = function (n) {           // n: 0 = hiçbiri, 1..3
    steps.forEach(function (li, k) {
      li.classList.toggle('on', k < n);
      li.classList.toggle('now', k === n - 1 && n < steps.length);
    });
  };

  // hareket istemeyenler için: ilk proje, bitmiş hâliyle
  if (reduced) {
    setInfo(0);
    urlEl.textContent = host(list[0]);
    bld.classList.add('b-live');
    setStep(3);
    return;
  }

  var timers = [];
  var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
  var clear = function () { timers.forEach(clearTimeout); timers = []; };

  var STATES = ['b-wire', 'b-reveal', 'b-live', 'b-out'];
  var state = function (s) {
    STATES.forEach(function (c) { bld.classList.remove(c); });
    if (s) s.split(' ').forEach(function (c) { bld.classList.add(c); });
  };

  var typeUrl = function (text, done) {
    var k = 0;
    urlEl.textContent = '';
    (function tick() {
      urlEl.textContent = text.slice(0, ++k);
      if (k < text.length) later(tick, 38 + Math.random() * 40);
      else later(done, 250);
    })();
  };

  var idx = 0;
  var run = function () {
    clear();
    var p = list[idx];
    state('');
    setStep(0);
    setInfo(idx);

    typeUrl(host(p), function () {
      state('b-wire'); setStep(1);
      later(function () {
        state('b-wire b-reveal'); setStep(2);
        later(function () {
          state('b-live'); setStep(3);
          later(function () {
            state('b-live b-out');
            later(function () { idx = (idx + 1) % list.length; run(); }, 500);
          }, 3200);
        }, 1550);
      }, 1100);
    });
  };

  // sekme görünmüyorken durdur, geri gelince baştan başlat
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clear(); else run();
  });

  run();
})();
