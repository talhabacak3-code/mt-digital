/* =====================================================================
   İmge Dijital — arayüz etkileşimleri
   Bağımlılık yok. prefers-reduced-motion her etkide gözetilir.
   ===================================================================== */
(function () {
  'use strict';

  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return RM.matches; };
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 1. yıl ---------- */
  var yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- 2. başlık gölgesi ---------- */
  var hdr = $('#hdr');
  if (hdr) {
    var onStick = function () { hdr.classList.toggle('stuck', window.scrollY > 8); };
    onStick();
    window.addEventListener('scroll', onStick, { passive: true });
  }

  /* ---------- 3. mobil menü ---------- */
  var burger = $('#burger'), nav = $('#nav');
  if (burger && nav) {
    var setNav = function (open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    };
    burger.addEventListener('click', function () {
      setNav(!nav.classList.contains('open'));
    });
    // menü içi bağlantıya tıklanınca kapat
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); }
    });
    // masaüstüne geçildiğinde açık kalmasın
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setNav(false);
    });
  }

  /* ---------- 4. giriş animasyonları ---------- */
  var revealAll = function () {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
    $$('.sp').forEach(function (el) { el.classList.add('in'); });
    $$('.steps').forEach(function (el) { el.classList.add('in'); });
  };

  if (reduced() || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    // başlık kelimelerine kademeli gecikme
    $$('.sp').forEach(function (h) {
      $$('.sp-word > span', h).forEach(function (s, i) {
        s.style.setProperty('--d', (i * 85) + 'ms');
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    $$('.rv, .sp, .steps').forEach(function (el) { io.observe(el); });

    // hero üstteki öğeler hemen görünsün (katlamanın üstü)
    requestAnimationFrame(function () {
      $$('#hero .rv, #hero .sp').forEach(function (el) { el.classList.add('in'); });
    });
  }

  /* ---------- 5. hizmet akordiyonu ---------- */
  var svcItems = $$('[data-svc]');
  svcItems.forEach(function (item) {
    var btn = $('.svc-btn', item);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      // tek seferde bir panel açık (editoryal okuma düzeni)
      svcItems.forEach(function (o) {
        o.classList.remove('open');
        var b = $('.svc-btn', o);
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- 6. SSS akordiyonu ---------- */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    if (!q) return;
    q.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- 7. hero görselleştirmesi: fare ve kaydırma parallaxı ---------- */
  var viz = $('#viz');
  if (viz && !reduced()) {
    var panels = $$('.viz-panel', viz);
    var mx = 0, my = 0, sy = 0, raf = null;

    var apply = function () {
      raf = null;
      panels.forEach(function (p) {
        var d = parseFloat(p.getAttribute('data-depth') || '10') / 100;
        var tx = (mx * d * 26).toFixed(2);
        var ty = (my * d * 20 + sy * d * -0.5).toFixed(2);
        p.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      });
    };
    var schedule = function () { if (!raf) raf = requestAnimationFrame(apply); };

    // yalnızca gerçek fareli cihazlarda
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      viz.parentElement.addEventListener('mousemove', function (e) {
        var r = viz.getBoundingClientRect();
        mx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        my = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        mx = Math.max(-1, Math.min(1, mx));
        my = Math.max(-1, Math.min(1, my));
        schedule();
      });
      viz.parentElement.addEventListener('mouseleave', function () {
        mx = 0; my = 0; schedule();
      });
    }

    window.addEventListener('scroll', function () {
      var r = viz.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      sy = (window.innerHeight / 2 - (r.top + r.height / 2)) / 10;
      schedule();
    }, { passive: true });
  }

  /* ---------- 8. başa dön ---------- */
  var toTop = $('#toTop');
  if (toTop) {
    var onTop = function () { toTop.classList.toggle('show', window.scrollY > 700); };
    onTop();
    window.addEventListener('scroll', onTop, { passive: true });
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 9. portföy (js/projects.js verisinden) ---------- */
  (function () {
    var grid = $('#pfGrid'), empty = $('#pfEmpty');
    if (!grid) return;
    var list = (window.PROJELER || []).filter(function (p) { return p && p.baslik; });
    if (!list.length) return;              // veri yoksa dürüst boş alan kalır

    var esc = function (s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    };

    grid.innerHTML = list.map(function (p) {
      var shot = p.gorsel
        ? '<img src="' + esc(p.gorsel) + '" alt="' + esc(p.gorselAlt || (p.baslik + ' proje görseli')) + '" loading="lazy" decoding="async" width="760" height="475" />'
        : '';
      var link = p.baglanti
        ? '<a class="tlink" href="' + esc(p.baglanti) + '" target="_blank" rel="noopener">Projeyi inceleyin'
          + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>'
        : '';
      return '<article class="pf-card rv in">'
        + '<div class="pf-shot">' + shot
        + (p.kategori ? '<span class="pf-cat">' + esc(p.kategori) + '</span>' : '')
        + '</div>'
        + '<div class="pf-body"><h3>' + esc(p.baslik) + '</h3>'
        + (p.aciklama ? '<p>' + esc(p.aciklama) + '</p>' : '')
        + link + '</div></article>';
    }).join('');

    grid.hidden = false;
    if (empty) empty.hidden = true;
  })();

  /* ---------- 10. teklif formu ---------- */
  (function () {
    var form = $('#leadForm');
    if (!form) return;

    var note   = $('#leadNote');
    var submit = $('#leadSubmit');
    var label  = submit ? submit.querySelector('span') : null;
    var tField = $('#lf-t');

    // form gösterim zamanı — çok hızlı gönderimler bot sayılır
    if (tField) tField.value = String(Date.now());

    var ENDPOINT = 'https://imgedijital.com/api/lead';
    var WA = 'https://wa.me/905536769156?text=';

    var show = function (kind, html) {
      if (!note) return;
      note.className = 'form-note show ' + kind;
      note.innerHTML = html;
    };

    var setErr = function (name, msg) {
      var box = form.querySelector('[data-err="' + name + '"]');
      var inp = form.querySelector('[name="' + name + '"]');
      if (box) box.textContent = msg || '';
      if (inp) {
        if (msg) inp.setAttribute('aria-invalid', 'true');
        else inp.removeAttribute('aria-invalid');
      }
    };

    var validate = function (d) {
      var e = {};
      if (!d.name || d.name.trim().length < 3) e.name = 'Lütfen ad ve soyadınızı yazın.';
      var digits = (d.phone || '').replace(/\D/g, '');
      if (digits.length < 10) e.phone = 'Geçerli bir telefon numarası girin.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) e.email = 'Geçerli bir e-posta adresi girin.';
      if (!d.service) e.service = 'Bir hizmet seçin.';
      return e;
    };

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();

      var fd = new FormData(form);
      var d = {};
      fd.forEach(function (v, k) { d[k] = typeof v === 'string' ? v.trim() : v; });

      ['name', 'phone', 'email', 'service', 'company', 'website', 'message'].forEach(function (k) { setErr(k, ''); });

      var errs = validate(d);
      var keys = Object.keys(errs);
      if (keys.length) {
        keys.forEach(function (k) { setErr(k, errs[k]); });
        show('bad', 'Lütfen işaretli alanları kontrol edin.');
        var first = form.querySelector('[name="' + keys[0] + '"]');
        if (first) first.focus();
        return;
      }

      if (submit) submit.disabled = true;
      if (label) label.textContent = 'Gönderiliyor…';
      if (note) { note.className = 'form-note'; note.innerHTML = ''; }

      var waMsg = 'Merhaba, ' + d.service + ' konusunda teklif almak istiyorum.'
        + (d.company ? ' Firma: ' + d.company + '.' : '');
      var waLink = '<a href="' + WA + encodeURIComponent(waMsg) + '" target="_blank" rel="noopener">WhatsApp\'tan yazın</a>';

      var fail = function (msg) {
        show('bad', msg + ' Dilerseniz hemen ' + waLink
          + ' ya da <a href="tel:+905536769156">0553 676 91 56</a> numarasını arayın.');
      };

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      })
        .then(function (r) {
          return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; })
            .catch(function () { return { ok: r.ok, status: r.status, data: {} }; });
        })
        .then(function (res) {
          if (res.ok && res.data && res.data.ok) {
            form.reset();
            if (tField) tField.value = String(Date.now());
            show('ok', '<strong>Talebiniz bize ulaştı.</strong> En kısa sürede size dönüyoruz. Acele bir durum varsa ' + waLink + '.');
            return;
          }
          // Gerçekten iletilmediyse başarılı gibi göstermiyoruz.
          if (res.status === 503) {
            fail('Form şu anda talep alamıyor.');
          } else if (res.status === 429) {
            show('bad', 'Kısa süre içinde çok fazla talep gönderildi. Lütfen birkaç dakika sonra tekrar deneyin veya ' + waLink + '.');
          } else if (res.status === 400) {
            fail('Talebiniz doğrulanamadı.');
          } else {
            fail('Talebiniz gönderilemedi.');
          }
        })
        .catch(function () {
          fail('Bağlantı kurulamadı.');
        })
        .then(function () {
          if (submit) submit.disabled = false;
          if (label) label.textContent = 'Teklif Talebini Gönder';
        });
    });

    // yazarken hatayı temizle
    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.name) setErr(el.name, '');
      });
    });
  })();

})();
