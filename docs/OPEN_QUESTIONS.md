# Açık konular

Bu dosyada karar gerektiren konular ve konuşulmuş başlangıç fikirleri bulunur. Uygulanmış özellik veya tamamlanmış entegrasyon olarak okunmamalıdır. İlk MVP kapsamı artık [MVP_SCOPE.md](MVP_SCOPE.md) dosyasında dondurulmuştur.

## 1. Alan adı ve isim

- `bizzat.tr` düşünülen adrestir.
- Alan adının müsaitliği/satın alma durumu ve marka tescil uygunluğu doğrulanmadı.

## 2. EİDS, kimlik ve ilan verme yetkisi

### EİDS entegrasyon yöntemi

EİDS artık açık bir ürün tercihi değil, production yayın önkoşuludur. Açık kalan konu **nasıl entegre edileceğidir**.

Henüz netleşmeyenler:

- Bizzat'ın EİDS'ye hangi teknik/kurumsal yöntemle bağlanabileceği.
- Sözleşme, başvuru, yetki ve erişim gereksinimleri.
- Test/sandbox imkânı olup olmadığı.
- Taşınmaz ve taşıt doğrulaması için gereken exact request/response akışları.
- Kullanıcıya gösterilecek doğrulama hata ve itiraz durumları.
- Entegrasyon kesintisinde production davranışının ne olacağı.

Karar: production'da doğrulama başarısızsa veya yapılamıyorsa ilan sessizce yayınlanamaz.

Uygulama durumu (2026-11-04): `VerificationProvider` adapter sınırı ve `verification_checks` tablosu eklendi. Local/test yayını explicit `EIDS_PROVIDER=mock` ile çalışıyor. Production'da mock provider reddediliyor; gerçek provider yapılandırılmadığında publish `DEPENDENCY_UNAVAILABLE` ile fail-closed kalıyor. Gerçek EİDS bağlantısı hâlâ açık.

### KVKK ve hassas veri

Henüz netleşmeyenler:

- TC kimlik numarası gibi verilerin Bizzat tarafından tutulmasına gerçekten ihtiyaç olup olmadığı.
- Plaka ve taşınmaz numarası için saklama süreleri.
- EİDS doğrulama cevabından hangi minimum verinin kalıcı tutulacağı.
- Log/redaction politikası.
- Kullanıcı aydınlatma ve açık rıza gereksinimleri.

Amaç mümkün olduğunca az hassas veri saklamaktır.

### Emlakta ilan sınırı

TC başına yaklaşık 3–4 ilan fikri hâlâ kesin ürün kuralı değildir.

Açık kalanlar:

- EİDS + moderasyon varken ek limite gerçekten ihtiyaç olup olmadığı.
- Gerekirse limitin aktif ilan mı, dönemsel ilan mı sayacağı.
- İstisna ve itiraz modeli.

İlk MVP bu limiti zorunlu kabul ederek kodlanmamalıdır.

## 3. İlk MVP için veri kaynakları

### Araç marka / seri / model

Uygulama durumu: Canonical `vehicle_brands`, `vehicle_series`, `vehicle_models` tabloları, değişken derinlikli `selection_path` ağacı ve TSB Phase B1/B2 offline curation altyapısı çalışıyor. Model yılı canonical hiyerarşiden ayrı olarak `car_details.model_year` alanında tutuluyor.

Açık kalanlar:

- Kısmi curation dışındaki markaların/modellerin (6.056 seri eşleşmesi) tam Türkiye kapsamına genişletilmesi,
- Dönemsel TSB güncelleme takvimi ve operatör onay ritmi.

### Türkiye konum verisi

Uygulama durumu: İl / ilçe / mahalle hiyerarşisi PostgreSQL’de tutuluyor ve explicit snapshot import + soft-deactivation ile yönetiliyor (`onurusluca/turkey-geo-api` v1.3 pinned kaynak manifesti). Harita-odaklı ürün ilk MVP şartı değildir.

Açık kalanlar:

- Resmi NVI veya güncel idari veri kaynağına geçiş ihtiyacı ve güncelleme sıklığı,
- İleride koordinat/geocoding gerekip gerekmeyeceği.

## 4. Teknik altyapı

Uygulama durumu: Teknik yığın ve tek VM modular monolith mimarisi [teknik mimari tasarımında](superpowers/specs/2026-09-07-technical-architecture-design.md) kesinleşip uygulandı (Next.js + Fastify + Kysely + PostgreSQL 18 + Better Auth + local `sharp` WebP medya + Docker Compose + Caddy + `pg_dump` yedekleme script’leri + GitHub Actions CI).

Açık kalan operasyonel konular:

- Canlı VM/VDS sağlayıcı seçimi ve off-site yedekleme hedefi (ör. S3 uyumlu depolama),
- Canlı ortam log/uyarı izleme eşikleri,
- İleride ölçek gerektiğinde medya için S3/CDN veya arama için PostgreSQL FTS/GIN geçişi.

## 5. İletişim ayrıntıları

İlk MVP'de kanal kararı verildi: **telefon odaklı**, site içi mesajlaşma yok.

Uygulama durumu: Telefon numarası varsayılan olarak gizli (`show_phone = false`) başlar, ilan detay yanıtına konmaz ve ayrı `/contact` ucundan döner. Scraping/kötüye kullanım için saatlik farklı ilan bazlı rate limit (ziyaretçi: 15, üye: 30; HMAC-SHA256 IP hash) uygulandı.

Açık kalan küçük uygulama ayrıntıları:

- numara doğrulama yönteminin auth ile aynı olup olmayacağı (SMS/OTP maliyeti ve gerekliliği).

## 6. Moderasyon operasyonu

İlk MVP'de ilan raporlama, moderasyon, itiraz ve hesap yaptırımı akışları çalışıyor.

Uygulama durumu: public rapor endpoint'i, ziyaretçi/üye raporu, altı rapor nedeni (`fraud`, `wrong_category`, `prohibited`, `duplicate`, `misleading`, `other`), HMAC IP hash’li anonim/üye rate limit ve tekil açık rapor koruması, 24 saatlik SLA takibi (`due_soon`/`overdue`), reddedilen ilan için tek seferlik itiraz (`/moderasyon/itirazlar`), customer service yaptırımları (`/destek`: uyarı, süreli askıya alma, ban, reaktivasyon, ilan kaldırma) ve süper admin rol yönetimi (`/yonetim`) uygulandı.

Henüz netleşmeyenler:

- İleride emlakçı/galerici davranışını tespit etmek için ek sinyaller ve otomasyon eşikleri,
- İtiraz sonrası üst inceleme veya operasyonel eskalasyon süreci.

## 7. Gelir modeli ve ticari kapsam

Açık:

- ilan ücretli mi ücretsiz mi,
- ücretsiz ilan limiti,
- abonelik,
- öne çıkarma/doping,
- gelir modeli,
- ilk ticari lansman bölgesi.

İlk MVP'de ödeme/abonelik/doping yoktur; bu karar gelir modelini kalıcı olarak reddetmez.

## 8. Tasarım üretimi

Açık:

- kesin font ailesi ve lisansı,
- SVG/vector logo,
- favicon/app icon seti,
- gerçek ekranlarda erişilebilirlik/kontrast doğrulaması,
- responsive breakpoint ve component-level tasarım detayları.

Görsel yön değişmiyor: açık mavi, beyaz/açık tonlar, sade ve profesyonel.

## 9. Sonraki kategori genişlemesi

İlk MVP kategorileri artık açık konu değildir:

- Satılık Daire
- Kiralık Daire
- Satılık Otomobil

Sonraki hangi kategorinin ekleneceği MVP ana döngüsü çalıştıktan sonra kararlaştırılacaktır. Araç kiralama ve diğer emlak/vasıta sınıfları uzun vadeli ürün kapsamındadır.
