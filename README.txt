SWAG BİLGİSAYAR — WEB SİTESİ
============================

Nasıl açılır?
- index.html dosyasına çift tıklamanız yeterli. Site tamamen statik çalışır (sunucu gerekmez).
- İsterseniz klasörün içinde "python3 -m http.server 8080" çalıştırıp
  http://localhost:8080 adresinden de açabilirsiniz.

Sayfalar
- index.html ................ Ana sayfa (hero, reklam vitrini, kategoriler, öne çıkanlar, parçalar, sistem toplama, kampanyalar, bülten)
- bilgisayarlar/ ............ Hazır sistemler listesi + filtreler
- parcalar/ ................. Bilgisayar parçaları (işlemci, ekran kartı, bellek, depolama, kasa, monitör)
- sistem-topla/ ............. Parça seçerek sistem toplama ve uyumluluk kontrolü
- oem-sistemler/ ............ OEM / toplu alım sayfası
- kampanyalar/ .............. Kampanya takvimi ve geri sayım
- iletisim/ ................. İletişim bilgileri ve mesaj formu
- arama/ .................... Ürün arama sonuçları (arama/?q=...)
- kategoriler/oyun, ofis, tasarim .. Kategori sayfaları

Renkler (değiştirilmedi)
- Kırmızı #8A101C
- Antrasit #292929
- Krem #F5F3EF
Yardımcı tonlar bu üç rengin açık/koyu varyasyonlarıdır (#EBE7DF, #6C0B15 gibi).

Görseller
- img/products/ ... Zip'te gönderdiğiniz 49 ürün fotoğrafından düzenlenen 45 ürün görseli (zeminler krem tona uyarlandı).
- img/cut/ ........ Reklam ve hero alanları için arka planı temizlenmiş şeffaf kesimler.
- Tüm görseller yerel klasördedir, internet bağlantısı gerektirmez.

Teknik
- Saf HTML + CSS + JavaScript. Çerçeve veya derleme adımı yok.
- Ürün verisi: js/data.js · Etkileşimler: js/app.js · Stiller: css/style.css
- Fontlar fonts/ klasöründe yereldir (Barlow Condensed + Inter).
- Sepet, favoriler ve giriş demo amaçlıdır; veriler yalnızca tarayıcının localStorage'ında tutulur,
  hiçbir sunucuya gönderilmez. Gerçek ödeme alınmaz.
