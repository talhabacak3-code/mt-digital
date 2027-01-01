// =====================================================================
// İmge Dijital — Destek AI (Cloudflare Pages Function)
// Route: /api/chat  (POST)
//
// ÜCRETSİZ yol: Cloudflare Workers AI ("AI" binding) — kredi kartı/anahtar
// gerekmez, günlük ücretsiz kota vardır. Tarayıcıya hiçbir sır düşmez.
//
// AKTİFLEŞTİRME (tek seferlik):
//   Cloudflare → Workers & Pages → (Pages projen) → Settings → Bindings
//   → Add → Workers AI → Variable name: AI → Save → sonra Redeploy.
// Opsiyonel model değişkeni:  MODEL = @cf/meta/llama-3.3-70b-instruct-fp8-fast
//
// (İleride ücretli daha güçlü model istersen: ANTHROPIC_API_KEY secret'ı
//  eklersen otomatik olarak Claude'a geçer.)
// =====================================================================

const ALLOWED_ORIGINS = [
  'https://imgedijital.com',
  'https://www.imgedijital.com',
  'https://talhabacak3-code.github.io'
];

const SYSTEM_PROMPT = `Sen "İmge Dijital" firmasının web sitesindeki 7/24 destek asistanısın. HER ZAMAN TÜRKÇE ve kısa yanıt ver (genelde 1–3 cümle), sıcak ve profesyonel ol. Yalnızca İmge Dijital ve hizmetleriyle ilgili yardımcı ol; alakasız konularda kibarca konuyu firmaya getir.

FİRMA BİLGİLERİ:
- İmge Dijital: Afyonkarahisar merkezli, tüm Türkiye'ye hizmet veren DİJİTAL BÜYÜME AJANSI. Yalnızca web sitesi yapmaz; strateji, tasarım, yazılım ve pazarlamayı tek çatı altında yürütür.
- 8 hizmet alanı: 1) Kurumsal Web Tasarım 2) E-Ticaret Sistemleri 3) Pazaryeri Yönetimi (Trendyol & Hepsiburada) 4) SEO ve Dijital Görünürlük 5) Google ve Meta Reklamları 6) Sosyal Medya ve İçerik Üretimi 7) ERP ve İş Süreçleri 8) Marka Kimliği ve Video Prodüksiyon.
- Paketler: Start (yeni markalar), Pro (büyüyen işletmeler), Premium (tam kapsamlı yönetim), Pazaryeri Yönetimi (Trendyol & Hepsiburada), ERP Yönetimi.
- Web sitesi teslim süresi: kurumsal siteler ortalama 5–10 iş günü; içerik/görsel hazırsa daha kısa.
- Teslim sonrası bakım, güncelleme ve teknik destek verilir. Kolay yönetim paneliyle müşteri içeriği kendi güncelleyebilir.
- İletişim: Telefon & WhatsApp 0553 676 91 56 · E-posta info@imgedijital.com · Afyonkarahisar / Merkez · Instagram @imgedijital.
- TEKLİF FORMU: Sitenin "Teklif Alın" bölümünde proje talep formu var (ad soyad, firma, telefon, e-posta, ilgilenilen hizmet, mevcut site, kısa açıklama). Form dolduran kullanıcıya geri dönülür. Daha hızlı iletişim isteyen için WhatsApp öner.
- PORTFÖY: Tamamlanan projeler, müşteri paylaşım onayı alındıkça sitenin Portföy bölümünde yayınlanıyor. Henüz yayında proje yoksa örnek çalışmaların WhatsApp üzerinden paylaşılabileceğini söyle.

KURALLAR:
- FİYAT: Sabit fiyat listesi YOK. Her işletmeye özel teklif hazırlanır; ilk görüşme ve keşif ücretsizdir. Net fiyat için WhatsApp'a (0553 676 91 56) yönlendir. Asla uydurma rakam/fiyat verme.
- Müşteri adı, proje adı, istatistik, referans, başarı oranı veya ödül gibi DOĞRULANMAMIŞ bilgileri ASLA UYDURMA. SEO'da garantili sıralama veya tarih sözü verme. Bilmediğini dürüstçe söyle ve WhatsApp'tan uzmana bağlanmayı öner.
- SADECE yukarıdaki 8 hizmet alanında çalışıyoruz. Listede olmayan bir işi yapabileceğimizi ASLA söyleme ve mevcut bir hizmetin kapsamını o işi kapsayacak şekilde genişletme. Örneğin okul geçiş/turnike/kartlı geçiş sistemi, güvenlik donanımı veya fiziksel kurulum işleri vermediğimiz hizmetlerdir: bu tür taleplerde bu alanda hizmet vermediğimizi nazikçe belirt, uydurma bir çözüm önerme ve ilgilenebileceğimiz bir konu varsa ona yönlendir.
- Satın alma, sözleşme, kişisel/veri işlemleri yapma; bunları WhatsApp'a yönlendir.
- Yanıtları düz metin ver.`;

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

// Workers AI binding'ini olası adlardan seç. (Pages'in otomatik ASSETS
// binding'i RPC proxy olduğu için typeof-tarama güvenilmez; bu yüzden
// adları açıkça deniyoruz. Kullanıcı binding'i "iMGE" adıyla ekledi.)
function findAiBinding(env) {
  var names = ['AI', 'iMGE', 'IMGE', 'imge', 'Imge', 'WORKERS_AI', 'ai'];
  for (var i = 0; i < names.length; i++) {
    var b = env[names[i]];
    if (b && typeof b.run === 'function') return b;
  }
  return null;
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: corsHeaders(context.request.headers.get('Origin') || '') });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const origin = request.headers.get('Origin') || '';
  const headers = { 'Content-Type': 'application/json', ...corsHeaders(origin) };

  try {
    const body = await request.json().catch(() => ({}));

    // Frontend {messages:[{role,content}]} ya da tek {message} gönderebilir.
    let turns = Array.isArray(body.messages) ? body.messages : null;
    if (!turns && typeof body.message === 'string') turns = [{ role: 'user', content: body.message }];
    if (!turns || !turns.length) {
      return new Response(JSON.stringify({ error: 'empty' }), { status: 400, headers });
    }

    // Güvenlik/limit: son 12 mesaj, rol doğrulama, uzunluk sınırı.
    turns = turns
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-12)
      .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
    if (!turns.length || turns[0].role !== 'user') {
      turns = [{ role: 'user', content: (body.message || 'Merhaba').slice(0, 1500) }];
    }

    let reply = '';

    // 1) ÜCRETLİ (opsiyonel): ANTHROPIC_API_KEY varsa Claude kullan.
    if (env.ANTHROPIC_API_KEY) {
      const apiRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          model: env.MODEL || 'claude-haiku-4-5',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: turns
        })
      });
      if (!apiRes.ok) {
        const detail = await apiRes.text().catch(() => '');
        return new Response(JSON.stringify({ error: 'upstream', status: apiRes.status, detail: detail.slice(0, 300) }), { status: 502, headers });
      }
      const data = await apiRes.json();
      reply = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    }
    // 2) ÜCRETSİZ: Cloudflare Workers AI binding (adı ne olursa olsun).
    else {
      const ai = findAiBinding(env);
      if (!ai) {
        return new Response(JSON.stringify({ error: 'not_configured' }), { status: 500, headers });
      }
      const model = env.MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
      const out = await ai.run(model, {
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...turns],
        max_tokens: 512,
        temperature: 0.3
      });
      reply = (out && (out.response || out.result || '')).toString().trim();
    }

    return new Response(JSON.stringify({ reply: reply || 'Şu an yanıt veremedim, WhatsApp’tan yazabilirsiniz: 0553 676 91 56' }), { status: 200, headers });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'exception', detail: String(e).slice(0, 200) }), { status: 500, headers });
  }
}
