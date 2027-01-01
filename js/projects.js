/* =====================================================================
   PORTFÖY VERİSİ
   ---------------------------------------------------------------------
   Ana sayfadaki "Portföy" bölümü bu dosyadan beslenir.
   Dizi boş olduğu sürece sayfada uydurma proje gösterilmez; yerine
   "örnek çalışmaları isteyin" alanı görünür.

   YENİ PROJE EKLEMEK İÇİN:
   Aşağıdaki PROJELER dizisine, şu kalıpta bir nesne ekleyin:

     {
       baslik:    'Proje veya müşteri adı',
       kategori:  'Web Tasarım',                      // kartın üzerindeki etiket
       aciklama:  'Bir iki cümlelik kısa özet.',
       gorsel:    'assets/img/portfoy/proje-adi.jpg',  // 1520x950 px önerilir
       gorselAlt: 'Görselin kısa açıklaması',          // erişilebilirlik için
       baglanti:  'https://musteri-sitesi.com'         // yoksa satırı silin
     }

   Web sitesi olmayan işler (pazaryeri mağaza yönetimi gibi) için kayda
   heroDisi: true ekleyin: kart portföyde görünür, ancak hero'daki 'siteyi
   kurma' animasyonuna girmez — o anlatı yalnızca bizim kurduğumuz siteler
   için doğru.

   Görselleri assets/img/portfoy/ klasörüne koyun.
   Yalnızca gerçekten tamamlanmış ve paylaşım izni olan projeleri ekleyin.
   ===================================================================== */

window.PROJELER = [
  {
    baslik:    'Şegra Pure Life',
    kategori:  'Pazaryeri · Trendyol & Hepsiburada',
    aciklama:  'Takviye edici gıda satan marka için pazaryeri danışmanlığı: Trendyol ve Hepsiburada mağazalarının yönetimi, ürün listeleme ve optimizasyon, reklam ve kampanya takibi.',
    gorsel:    'assets/img/portfoy/segra-pure-life.jpg',
    gorselAlt: 'Şegra Pure Life Trendyol mağazasının görünümü',
    baglanti:  'https://www.trendyol.com/magaza/segra-pure-life-m-1202265',
    heroDisi:  true
  },
  {
    baslik:    'Ahmet Barlak İnşaat & Mühendislik',
    kategori:  'İnşaat · Kurumsal Web Tasarım',
    aciklama:  'Afyonkarahisar merkezli inşaat ve mühendislik firması için kurumsal site: dört hizmet alanının ayrı ayrı anlatıldığı hizmetler sayfası, arsadan anahtara beş aşamalı süreç anlatımı ve teknik çizim diline dayanan özgün bir görsel kimlik.',
    gorsel:    'assets/img/portfoy/ahmet-barlak-insaat.jpg',
    gorselAlt: 'Ahmet Barlak İnşaat web sitesinin ana sayfa görünümü',
    baglanti:  'https://ahmetbarlakinsaat.com.tr'
  },
  {
    baslik:    'Diş Hekimi Murat Serteser',
    kategori:  'Sağlık · Web Tasarım',
    aciklama:  'Afyonkarahisar\'da bir diş muayenehanesi için çok sayfalı site: tedavi anlatımları, muayenehane galerisi, blog, sık sorulan sorular ve hasta sorularını yanıtlayan destek asistanı.',
    gorsel:    'assets/img/portfoy/serteser-dis.jpg',
    gorselAlt: 'Serteser Diş web sitesinin ana sayfa görünümü',
    baglanti:  'https://serteserdis.com'
  },
  {
    baslik:    'Önder Mali Müşavirlik',
    kategori:  'Kurumsal · Web Tasarım',
    aciklama:  'Serbest muhasebeci mali müşavir için kurumsal site: hizmet sayfaları, güncel mevzuat duyuruları, vergi takvimi ve hesaplama araçları.',
    gorsel:    'assets/img/portfoy/onder-mali-musavirlik.jpg',
    gorselAlt: 'Önder Mali Müşavirlik web sitesinin ana sayfa görünümü',
    baglanti:  'https://ondermalimusavirlik.com'
  },
  {
    baslik:    'İncir Bahçesi',
    kategori:  'Marka · Satış Sitesi',
    aciklama:  'Yöresel ürünler satan yeni bir aile markası için tek sayfalık tanıtım ve WhatsApp üzerinden sipariş alan satış sitesi.',
    gorsel:    'assets/img/portfoy/incir-bahcesi.jpg',
    gorselAlt: 'İncir Bahçesi web sitesinin ana sayfa görünümü',
    baglanti:  'https://incirbahcesi.com.tr'
  }
];
