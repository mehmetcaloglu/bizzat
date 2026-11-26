# Bizzat arayüz davranışı — keşif odaklı alternatif

Ürün kararları `README.md`, `docs/MVP_SCOPE.md`, `docs/reference/SAHIBINDEN_REFERENCE.md` ve mevcut API contracts'tan gelir. Görsel değerlerin runtime sahibi `apps/web/app/globals.css`; gerekçeleri `DESIGN.md` içindedir.

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
|---|---|---|---|---|
| Select/Listbox | HTML select | Mevcut filtre ve domain form bileşenleri | Native; popup geometrisi ve klavye davranışı platforma aittir | Web testleri + tarayıcı |
| Form | Mevcut domain formları, AuthForm, MarketSearch | API contracts ve mevcut validator'lar | Explicit submit, alan/inline hata, duplicate submit engeli | Web testleri + tarayıcı |
| Scrollbar | globals.css global baseline | DESIGN.md token mapping | İnce görünür scrollbar, forced-colors sistem sahibi | Tarayıcı computed style |
| CRUD | Mevcut ilan verme/düzenleme ve ilanlarım bileşenleri | Mevcut API yaşam döngüsü | Taslak URL ve başarı hedefleri korunur | Mevcut testler; bu deney tam CRUD QA iddiası değildir |
| Toast | Mevcut inline status/alert bölgeleri | İlgili domain bileşenleri | Yeni toast provider eklenmez | Mevcut web testleri |

- Ana sayfa araması explicit GET ile `q`, `provinceId` ve daire için `transactionType` parametrelerini ilgili kategoriye gönderir. Başlık/açıklama aramasıdır; ayrı araç katalog araması iddiası taşımaz.
- Feed filtre ve sıralaması URL'de kalır, daha fazla göster kullanıcı eylemidir. Mobil filtreler kapalı başlayıp erişilebilir bir düğmeyle açılır; işlem türü görünür kalır.
- Ana sayfa üç feed'i bağımsız yükler; kısmi hata sağlam kategorileri gizlemez. Kategoriler sırayla gösterilir; API'nin sağlamadığı kategoriler arası tarih sıralaması iddia edilmez.
- Yükleniyor, boş, sonuç yok ve yeniden deneme durumları korunur. Görseli olmayan veya yüklenemeyen ilan açıkça fotoğrafsız gösterilir.
- Telefon, EİDS, roller ve yayınlama kararları API'ye aittir. Görsel deney bu domain kararlarını değiştirmez.
- Türkçe, sen dili ve tr-TR fiyatlar kullanılır. Girişte alan hataları metinle ilişkilidir; ilk hata odaklanır, şifre görünürlüğü klavyeyle değişir; bağlantı hatası girilenleri silmez.
- Focus, skip-link, native klavye davranışı ve reduced-motion ortak CSS'dedir. Destructive domain eylemleri mevcut component ve server kurallarını izler.
