# Bizzat — Production Deploy, Caddy ve Yedekleme Rehberi

Bu rehber, onaylanan [teknik mimari tasarımındaki](superpowers/specs/2026-09-07-technical-architecture-design.md) tek Linux VM/VDS topolojisini çalıştırmak içindir:

```text
Internet (80/443) -> Caddy -> Web (:3000) & API (:4000) -> PostgreSQL 18 (:5432)
```

Yalnız Caddy internete açıktır. `api`, `web` ve `postgres` yalnız özel Docker ağındadır; PostgreSQL portu dışarıya açılmaz.

## 1. Önkoşullar

- Docker Engine + Docker Compose v2 kurulu tek Linux VM/VDS.
- Güvenlik duvarında yalnız `80/tcp`, `443/tcp`, `443/udp` ve kısıtlı SSH açık.
- Alan adının A/AAAA kayıtları sunucuya yönlendirilmiş (`BIZZAT_DOMAIN`).

## 2. Ortam Dosyasını Hazırla

Repoda bulunan [`.env.prod.example`](../.env.prod.example) dosyasını sunucuda `.env.prod` olarak kopyala (asla git’e commit etme):

```bash
cp .env.prod.example .env.prod
chmod 600 .env.prod
```

Tüm placeholder’ları gerçek güçlü değerlerle değiştir:

- `POSTGRES_PASSWORD` ve `DATABASE_URL` şifresi güçlü ve eşleşen değerler olmalı.
- `BETTER_AUTH_SECRET` ve `REPORT_RATE_LIMIT_SECRET` ayrı, en az 32 karakterlik rastgele secret’lar olmalı (`openssl rand -hex 32`).
- `BETTER_AUTH_URL` public HTTPS origin olmalı (ör. `https://bizzat.tr`).
- `TRUST_PROXY=loopback,uniquelocal` korunmalı; böylece Caddy arkasındaki gerçek istemci IP’si anonim rapor rate-limit hash’inde doğru okunur. Fastify 5 sayısal hop sayısını (`1` gibi) güvenlik nedeniyle reddeder.
- `EIDS_PROVIDER` production’da `mock` olamaz (`createVerificationProvider` startup’ta hata fırlatır). Gerçek EİDS entegrasyonu tanımlanana kadar boş bırakılır ve yayın kapısı `fail-closed` kalır.

## 3. İmajları Derle, Veritabanını Başlat ve Explicit Migration Çalıştır

API startup sırasında migration veya referans veri importu **çalıştırmaz**. İlk kurulumda ve şema değişikliği içeren sürümlerde sırayla:

```bash
# 1) İmajları derle
docker compose -f compose.prod.yml --env-file .env.prod build

# 2) PostgreSQL'i başlat ve sağlıklı olmasını bekle
docker compose -f compose.prod.yml --env-file .env.prod up -d postgres

# 3) Explicit auth + domain migration'larını çalıştır
docker compose -f compose.prod.yml --env-file .env.prod run --rm --no-deps api \
  node apps/api/dist/db/migrate-cli.js
```

### Referans Verileri (Explicit Bakım Komutları)

```bash
# Curated Türkiye araç kataloğu importu
docker compose -f compose.prod.yml --env-file .env.prod run --rm --no-deps api \
  node apps/api/dist/reference/vehicle/catalog-import-cli.js data/reference/vehicles/catalog.json

# Hazırlanan Türkiye konum snapshot importu (dosyayı sunucuda mount edip ver)
docker compose -f compose.prod.yml --env-file .env.prod run --rm --no-deps \
  -v /path/to/locations.json:/tmp/locations.json:ro api \
  node apps/api/dist/reference/import/import-cli.js /tmp/locations.json
```

## 4. Uygulamayı Başlat ve Doğrula

```bash
docker compose -f compose.prod.yml --env-file .env.prod up -d
```

Smoke kontrolleri:

```bash
curl -fsS "https://${BIZZAT_DOMAIN}/api/v1/health"
curl -fsS "https://${BIZZAT_DOMAIN}/api/v1/ready"
curl -fsS "https://${BIZZAT_DOMAIN}/api/v1/reference/vehicle/brands" | head -c 200
```

## 5. Yedekleme ve Geri Yükleme

Aynı VM üzerindeki Docker volume kalıcılık sağlar ama **yedek değildir**.

### Manuel / Cron Yedek

```bash
BACKUP_DIR=/var/backups/bizzat RETENTION_DAYS=14 BACKUP_MEDIA=true \
  ./infra/backup/db-backup.sh
```

Örnek günlük cron (UTC 03:00):

```cron
0 3 * * * cd /opt/bizzat && BACKUP_DIR=/var/backups/bizzat RETENTION_DAYS=14 BACKUP_MEDIA=true ./infra/backup/db-backup.sh >> /var/log/bizzat-backup.log 2>&1
```

`/var/backups/bizzat` dizinini `rclone` veya `rsync` ile farklı bir sağlayıcı/nesne depolama hedefine senkronize et.

### Geri Yükleme Tatbikatı

```bash
./infra/backup/db-restore.sh /var/backups/bizzat/bizzat-db-YYYYMMDDTHHMMSSZ.dump --confirm
```

Script, varsa `.sha256` dosyasını ve `pg_restore --list` ile dump bütünlüğünü doğrulamadan veritabanına yazmaz.
