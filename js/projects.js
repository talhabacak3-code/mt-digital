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

   Görselleri assets/img/portfoy/ klasörüne koyun.
   Yalnızca gerçekten tamamlanmış ve paylaşım izni olan projeleri ekleyin.
   ===================================================================== */

window.PROJELER = [
  // Örnek (kullanmak için başındaki // işaretlerini kaldırıp bilgileri değiştirin):
  // {
  //   baslik:    'Örnek Kurumsal Site',
  //   kategori:  'Web Tasarım',
  //   aciklama:  'Kurumsal tanıtım sitesi ve yönetim paneli kurulumu.',
  //   gorsel:    'assets/img/portfoy/ornek.jpg',
  //   gorselAlt: 'Örnek kurumsal site ana sayfa görünümü',
  //   baglanti:  'https://ornek.com'
  // }
];
