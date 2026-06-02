# Chrome Web Store — İzin Gerekçeleri (Dashboard)

Formda "Permission justification" alanlarına yapıştırın.

## storage

Kullanıcı ayarlarını (saat modu, arka plan, kısayollar, hava şehri, aksan renkleri) tarayıcı profilinde saklamak ve cihazlar arası senkron için gereklidir. Kişisel kimlik bilgisi depolanmaz.

## tabs

Popup'tan ayar kaydedildiğinde açık yeni sekme sayfalarının yenilenmesi için kullanılır; kullanıcı gezintisi izlenmez.

## host_permissions

| Host | Gerekçe |
|------|---------|
| `api.open-meteo.com` | Seçilen şehir için hava durumu widget'ı |
| `www.google.com` | Kullanıcı tanımlı kısayolların site favicon'ları |
| `www.youtube.com` | İçerik Takibi: @jahreinboss kanal RSS feed'i |
| `kick.com` | İçerik Takibi: son yayın / canlı yayın bilgisi |
| `api.fxtwitter.com` | İçerik Takibi: X profil durumu (korumalı hesapta profile yönlendirme) |

Hiçbir host'a kullanıcı kimliği veya arama geçmişi gönderilmez.

## Tek amaç (Single purpose)

Jahrein / Bushido Wildcats temalı özelleştirilmiş yeni sekme dashboard'u sunmak.

## Uzak kod

Kullanılmaz. Tüm kod paket içinde statiktir.

## Veri kullanımı

Kullanıcı verisi satılmaz, reklam profili oluşturulmaz, üçüncü taraflara PII aktarılmaz.
