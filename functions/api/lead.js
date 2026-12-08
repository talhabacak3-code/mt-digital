/* =====================================================================
   POST /api/lead — teklif formu alıcısı (Cloudflare Pages Function)
   ---------------------------------------------------------------------
   TESLİM YOLLARI (sırayla denenir, ilk yapılandırılmış olan kullanılır):

   1) E-POSTA — Resend üzerinden
      Cloudflare Pages → Settings → Environment variables:
        RESEND_API_KEY   = re_xxxxxxxx           (resend.com API anahtarı)
        LEAD_TO_EMAIL    = info@imgedijital.com  (talebin düşeceği adres)
        LEAD_FROM_EMAIL  = form@imgedijital.com  (Resend'de doğrulanmış alan adı)

   2) WEBHOOK — herhangi bir otomasyona ham JSON gönderir
        LEAD_WEBHOOK_URL = https://...           (Zapier / Make / Apps Script)

   3) Hiçbiri yoksa: 503 döner. Form "gönderildi" demez; ziyaretçiye
      WhatsApp ve telefon alternatifi gösterilir. Sahte başarı yok.

   SEÇİMLİK: LEAD_KV adlı bir KV namespace bağlanırsa IP başına
   hız sınırı devreye girer (saatte 5 talep).
   ===================================================================== */

const ALLOWED = [
  'https://imgedijital.com',
  'https://www.imgedijital.com',
  'https://talhabacak3-code.github.io'
];

const LIMIT_MAX = 5;          // saatte azami talep
const LIMIT_WINDOW = 3600;    // saniye
const MIN_FILL_MS = 3000;     // bundan hızlı gönderim = bot
const MAX_AGE_MS = 1000 * 60 * 60 * 6;

function cors(origin) {
  const h = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  };
  if (origin && ALLOWED.includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

const json = (body, status, origin) =>
  new Response(JSON.stringify(body), { status, headers: cors(origin) });

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: cors(request.headers.get('Origin')) });
}

export async function onRequestGet({ request }) {
  return json({ ok: false, error: 'method_not_allowed' }, 405, request.headers.get('Origin'));
}

const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

function validate(d) {
  const e = [];
  if (!d.name || d.name.length < 3) e.push('name');
  if ((d.phone || '').replace(/\D/g, '').length < 10) e.push('phone');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) e.push('email');
  if (!d.service) e.push('service');
  return e;
}

/* --- teslim: Resend --- */
async function sendEmail(env, d, meta) {
  const to = env.LEAD_TO_EMAIL;
  const from = env.LEAD_FROM_EMAIL || to;
  if (!env.RESEND_API_KEY || !to) return null;

  const rows = [
    ['Ad Soyad', d.name],
    ['Firma', d.company || '—'],
    ['Telefon', d.phone],
    ['E-posta', d.email],
    ['İlgilenilen hizmet', d.service],
    ['Mevcut web sitesi', d.website || '—'],
    ['Açıklama', d.message || '—'],
    ['Gönderim zamanı', meta.when],
    ['Kaynak', meta.ref || '—']
  ];

  const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const html =
    '<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;font-size:15px;color:#111">' +
    '<h2 style="margin:0 0 4px">Yeni teklif talebi</h2>' +
    '<p style="margin:0 0 18px;color:#666">imgedijital.com — proje formu</p>' +
    '<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:640px">' +
    rows.map(([k, v]) =>
      '<tr>' +
      '<td style="border:1px solid #e3e3e6;background:#f7f7f8;font-weight:600;white-space:nowrap;vertical-align:top">' + esc(k) + '</td>' +
      '<td style="border:1px solid #e3e3e6;white-space:pre-wrap">' + esc(v) + '</td>' +
      '</tr>').join('') +
    '</table></div>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'İmge Dijital Form <' + from + '>',
      to: [to],
      reply_to: d.email,
      subject: 'Teklif talebi — ' + d.name + ' · ' + d.service,
      html
    })
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    return { ok: false, detail: 'resend ' + res.status + ' ' + txt.slice(0, 300) };
  }
  return { ok: true, via: 'email' };
}

/* --- teslim: webhook --- */
async function sendWebhook(env, d, meta) {
  if (!env.LEAD_WEBHOOK_URL) return null;
  const res = await fetch(env.LEAD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kaynak: 'imgedijital.com/teklif', ...d, ...meta })
  });
  if (!res.ok) return { ok: false, detail: 'webhook ' + res.status };
  return { ok: true, via: 'webhook' };
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');

  // tarayıcıdan gelen çapraz kaynaklı istekler yalnızca bilinen alan adlarından
  if (origin && !ALLOWED.includes(origin)) {
    return json({ ok: false, error: 'origin_not_allowed' }, 403, origin);
  }

  let d;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400, origin);
  }
  if (!d || typeof d !== 'object') {
    return json({ ok: false, error: 'bad_payload' }, 400, origin);
  }

  // bot tuzağı
  if (clip(d._hp, 200)) {
    return json({ ok: true }, 200, origin);   // bota sessiz başarı; kayda geçmez
  }

  // doldurma süresi kontrolü
  const t = Number(d._t);
  if (Number.isFinite(t) && t > 0) {
    const age = Date.now() - t;
    if (age < MIN_FILL_MS || age > MAX_AGE_MS) {
      return json({ ok: false, error: 'timing' }, 400, origin);
    }
  }

  const lead = {
    name:    clip(d.name, 80),
    company: clip(d.company, 100),
    phone:   clip(d.phone, 24),
    email:   clip(d.email, 120),
    service: clip(d.service, 80),
    website: clip(d.website, 160),
    message: clip(d.message, 1200)
  };

  const bad = validate(lead);
  if (bad.length) {
    return json({ ok: false, error: 'validation', fields: bad }, 400, origin);
  }

  // seçimlik hız sınırı (KV bağlıysa)
  if (env.LEAD_KV) {
    const ip = request.headers.get('CF-Connecting-IP') || 'yok';
    const key = 'lead:' + ip;
    try {
      const n = Number((await env.LEAD_KV.get(key)) || 0);
      if (n >= LIMIT_MAX) {
        return json({ ok: false, error: 'rate_limited' }, 429, origin);
      }
      await env.LEAD_KV.put(key, String(n + 1), { expirationTtl: LIMIT_WINDOW });
    } catch {
      // sınırlayıcı hata verirse talebi engellemiyoruz
    }
  }

  const meta = {
    when: new Date().toISOString(),
    ref: clip(request.headers.get('Referer'), 200),
    ulke: request.headers.get('CF-IPCountry') || ''
  };

  // yapılandırılmış ilk teslim yolunu kullan
  let out = null;
  try {
    out = await sendEmail(env, lead, meta);
    if (!out) out = await sendWebhook(env, lead, meta);
  } catch (err) {
    return json({ ok: false, error: 'delivery_failed' }, 502, origin);
  }

  // Hiçbir teslim yolu yapılandırılmadı: başarılı gibi göstermiyoruz.
  if (out === null) {
    return json({ ok: false, error: 'not_configured' }, 503, origin);
  }
  if (!out.ok) {
    return json({ ok: false, error: 'delivery_failed' }, 502, origin);
  }

  return json({ ok: true, via: out.via }, 200, origin);
}
