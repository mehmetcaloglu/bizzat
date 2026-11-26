# Bizzat — Takip işleri

Bu dosya MVP sonrası açık işleri tek yerde tutar. Issue tracker yerine repo-owned ve kısa bir kayıt tercih edildi; her madde kendi diliminde spec/karar gerektiriyorsa ilgili dokümana bağlanır.

| Öncelik | İş | Neden / kabul yönü |
|---|---|---|
| P2 | Gerçek EİDS provider entegrasyonu | `vehicle_authority` ve `property_authority` için mock dışı, production’da fail-closed provider. |
| P3 | Canlı VM kurulumu ve off-site yedekleme aktivasyonu | `compose.prod.yml`, Caddy, Dockerfile’lar ve `infra/backup/*` hazır; hedef VM/domain + off-site sync hedefi seçilip ilk restore tatbikatı yapılacak. |
| P3 | Türkçe tam metin / ağırlıklı sıralama (ihtiyaç doğarsa) | `q` için `LIKE` escape ve `pg_trgm` partial GIN indeksleri eklendi; trafik büyürse Türkçe FTS/alaka sıralaması ölçümle değerlendirilir. |

## Notlar

- İlk MVP’nin üç ilan türü de (satılık daire, kiralık daire, satılık otomobil) çalışır durumdadır.
- Yeni özellik eklerken önce `docs/MVP_SCOPE.md`, `docs/DECISIONS.md` ve ilgili spec/plan dosyaları güncellenir.
- Bu dosya büyüyen bir yol haritası değil, açık işlerin kısa listesidir; tamamlanan madde silinir veya `docs/DECISIONS.md` kaydına dönüşür.
