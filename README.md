# FMÇ Suites — Otel Rezervasyon ve Konaklama Yönetim Sistemi

Otel işletmesinin oda, sezonluk fiyatlandırma, rezervasyon, check-in/check-out, ek hizmet, ödeme, temizlik ve personel süreçlerini yöneten ilişkisel veritabanı tabanlı web uygulaması.

## Geliştiriciler
- Fatih Muhammed Çelik 445852

## Kullanılan Teknolojiler
- **Veritabanı:** MySQL 8.0 (14 tablo, 3NF, 6 Trigger, 3 Stored Procedure + 1 demo prosedür, 2 View, Transaction, 7 bileşik indeks)
- **Backend:** Java, Spring Boot, Spring Security, JWT, Spring Data JPA, Spring Mail, iyzico Sandbox
- **Frontend:** React, Nginx
- **Ortam ve Test:** Docker Compose, Mailpit, Postman

## Proje Yapısı
- `backend/` — Spring Boot REST API (Entity, Repository, Service, Controller, Security) ve Dockerfile
- `frontend/` — Misafir, Resepsiyon ve Yönetici panelleri, Nginx yapılandırması ve Dockerfile
- `database/` — Şema (`database-schema.sql`), seed ve indeksler (`seed-and-indexes.sql`), tetikleyiciler (`triggers.sql`), prosedürler (`procedures.sql`), görünümler (`views.sql`), transaction demosu (`transaction_demo.sql`) ve indeks performans testi (`index_benchmark.sql`)
- `postman/` — Otomatik JWT ve ROLLBACK doğrulamalarını içeren `Otel_API.postman_collection.json`
- `docker-compose.yml` — MySQL, Backend, Frontend ve Mailpit konteyner tanımı

## Kurulum ve Çalıştırma (Docker Compose)

1. Örnek ortam dosyasını kopyalayın (varsayılan değerler Mailpit ile doğrudan çalışır; iyzico kart testi için Sandbox anahtarlarını ekleyebilirsiniz):
   ```bash
   cp .env.example .env
   ```
2. Tüm servisleri derleyip başlatın:
   ```bash
   docker compose up -d --build
   ```

### Çalışan Servisler
| Servis | Adres |
| :--- | :--- |
| Frontend (Web Arayüzü) | `http://localhost:3000` |
| Backend (REST API) | `http://localhost:8080/api` |
| Mailpit (E-Posta Test Ekranı) | `http://localhost:8025` |
| MySQL (Dış Bağlantı) | `localhost:3307` (`root` / ``, DB: `OtelRezervasyonDB`) |

### Hazır Test Hesapları
- **Yönetici:** `admin` / `123456`
- **Misafir:** `misafir1` / `123456`

*(Seed verisindeki test şifreleri ilk başarılı girişte otomatik olarak BCrypt hash'ine dönüştürülür.)*

## API ve Veritabanı Testleri
1. `postman/Otel_API.postman_collection.json` dosyasını Postman'a içeri aktarın.
2. Koleksiyon içindeki klasörleri `01` -> `06` sırasıyla çalıştırarak JWT giriş, RBAC (`403 Forbidden`), çakışan rezervasyon engeli (Trigger), sezon + ek hizmet tutar hesaplama (SP), check-out `ROLLBACK` / `COMMIT` (Transaction) ve `IslemLog` kayıtlarını doğrulayabilirsiniz.
3. İndeks performans karşılaştırması için `database/index_benchmark.sql`, SQL seviyesi transaction testi için `database/transaction_demo.sql` betiklerini MySQL üzerinde çalıştırabilirsiniz.

## Veritabanı Mimarisi (ER Diyagramı)
Sistem 3NF uyumlu 14 ilişkisel tablodan oluşmaktadır:

```mermaid
erDiagram
    Kullanici {
        int id PK
        string kullanici_adi
        string sifre
        string rol
    }
    Misafir {
        int id PK
        int kullanici_id FK
        string ad
        string soyad
        string tc_pasaport
        string telefon
        string e_posta
    }
    Personel {
        int id PK
        int kullanici_id FK
        string ad
        string soyad
        string gorev
    }
    OdaTipi {
        int id PK
        string tip_adi
        int kapasite
        decimal temel_fiyat
    }
    Oda {
        int id PK
        string oda_numarasi
        int kat
        int oda_tipi_id FK
        string durum
    }
    SezonFiyati {
        int id PK
        int oda_tipi_id FK
        date baslangic_tarihi
        date bitis_tarihi
        decimal gecelik_fiyat
    }
    Rezervasyon {
        int id PK
        int misafir_id FK
        int oda_id FK
        date giris_tarihi
        date cikis_tarihi
        string durum
    }
    Konaklama {
        int id PK
        int rezervasyon_id FK
        datetime gercek_giris_zamani
        datetime gercek_cikis_zamani
        int islem_yapan_personel_id FK
    }
    EkHizmet {
        int id PK
        string hizmet_adi
        decimal birim_fiyat
    }
    KonaklamaHizmeti {
        int id PK
        int konaklama_id FK
        int ek_hizmet_id FK
        int adet
        datetime tarih
    }
    Odeme {
        int id PK
        int konaklama_id FK
        decimal tutar
        string odeme_turu
        datetime tarih
    }
    TemizlikKaydi {
        int id PK
        int oda_id FK
        int personel_id FK
        datetime tarih
        string durum
    }
    IslemLog {
        int id PK
        string tablo_adi
        string islem_tipi
        datetime islem_zamani
    }
    Degerlendirme {
        int id PK
        int konaklama_id FK
        int puan
        string yorum
    }

    Kullanici ||--o| Misafir : "hesap"
    Kullanici ||--o| Personel : "hesap"
    OdaTipi ||--o{ Oda : "sahiptir"
    OdaTipi ||--o{ SezonFiyati : "fiyatlandirilir"
    Misafir ||--o{ Rezervasyon : "yapar"
    Oda ||--o{ Rezervasyon : "rezerve edilir"
    Oda ||--o{ TemizlikKaydi : "temizlenir"
    Personel ||--o{ TemizlikKaydi : "yapar"
    Personel ||--o{ Konaklama : "check-in/out"
    Rezervasyon ||--o| Konaklama : "donusur"
    Konaklama ||--o| Degerlendirme : "degerlendirilir"
    Konaklama ||--o{ Odeme : "odenir"
    Konaklama ||--o{ KonaklamaHizmeti : "alir"
    EkHizmet ||--o{ KonaklamaHizmeti : "eklenir"
```