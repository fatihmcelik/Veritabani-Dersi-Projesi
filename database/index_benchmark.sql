
-- FMÇ SUITES — 100.000 SATIRLIK İNDEKS PERFORMANS TESTİ (BENCHMARK)
-- Veritabanı: OtelRezervasyonDB
-- Amaç: Rezervasyon tarih/oda sorguları ve misafir e-posta aramalarında
--       indekssiz  ile indeksli 
--       sorgu sürelerini EXPLAIN ANALYZE ile karşılaştırmak.


USE OtelRezervasyonDB;


-- ADIM 1: İzole Benchmark Tablolarını Oluştur ( İndekssiz)

DROP TABLE IF EXISTS Rezervasyon_Benchmark;
DROP TABLE IF EXISTS Misafir_Benchmark;

CREATE TABLE Rezervasyon_Benchmark (
    id INT AUTO_INCREMENT PRIMARY KEY,
    misafir_id INT NOT NULL,
    oda_id INT NOT NULL,
    giris_tarihi DATE NOT NULL,
    cikis_tarihi DATE NOT NULL,
    kisi_sayisi INT NOT NULL,
    durum ENUM('beklemede', 'onayli', 'iptal', 'tamamlandi') NOT NULL,
    olusturma_tarihi DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE Misafir_Benchmark (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    soyad VARCHAR(50) NOT NULL,
    e_posta VARCHAR(100) NOT NULL,
    telefon VARCHAR(15) NOT NULL
) ENGINE=InnoDB;


-- ADIM 2: 100.000 Rezervasyon ve 50.000 Misafir Satırı Üret 

INSERT INTO Rezervasyon_Benchmark (misafir_id, oda_id, giris_tarihi, cikis_tarihi, kisi_sayisi, durum)
SELECT
    (seq % 50000) + 1 AS misafir_id,
    (seq % 200) + 1 AS oda_id,
    DATE_ADD('2020-01-01', INTERVAL (seq % 2500) DAY) AS giris_tarihi,
    DATE_ADD('2020-01-01', INTERVAL ((seq % 2500) + (seq % 5) + 1) DAY) AS cikis_tarihi,
    (seq % 4) + 1 AS kisi_sayisi,
    ELT((seq % 4) + 1, 'beklemede', 'onayli', 'iptal', 'tamamlandi') AS durum
FROM (
    SELECT (d0.n + d1.n * 10 + d2.n * 100 + d3.n * 1000 + d4.n * 10000) AS seq
    FROM (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d0
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d1
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d2
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d3
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d4
) sayilar;

INSERT INTO Misafir_Benchmark (ad, soyad, e_posta, telefon)
SELECT
    ELT((seq % 10) + 1, 'Ali', 'Ayse', 'Mehmet', 'Elif', 'Can', 'Selin', 'Burak', 'Deniz', 'Murat', 'Ece'),
    ELT((seq % 7) + 1, 'Yildiz', 'Ozturk', 'Arslan', 'Dogan', 'Kilic', 'Aslan', 'Cetin'),
    CONCAT('misafir', seq + 1, '@ornekmail.com'),
    CONCAT('0532', LPAD(seq % 10000000, 7, '0'))
FROM (
    SELECT (d0.n + d1.n * 10 + d2.n * 100 + d3.n * 1000 + d4.n * 10000) AS seq
    FROM (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d0
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d1
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d2
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) d3
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) d4
) sayilar;

ANALYZE TABLE Rezervasyon_Benchmark, Misafir_Benchmark;

SELECT
    (SELECT COUNT(*) FROM Rezervasyon_Benchmark) AS rezervasyon_satir_sayisi,
    (SELECT COUNT(*) FROM Misafir_Benchmark)     AS misafir_satir_sayisi;


--  İNDEKSSİZ ÖLÇÜMLER 



-- Test 1 (İndekssiz): Oda + Durum + Tarih Çakışma Kontrolü
EXPLAIN ANALYZE
SELECT id, oda_id, giris_tarihi, cikis_tarihi, durum
FROM Rezervasyon_Benchmark
WHERE oda_id = 42
  AND durum IN ('beklemede', 'onayli')
  AND giris_tarihi < '2026-07-20'
  AND cikis_tarihi > '2026-07-15';

-- Test 2 (İndekssiz): Tarih Aralığına Göre Onaylı Rezervasyonlar
EXPLAIN ANALYZE
SELECT id, misafir_id, oda_id, giris_tarihi, cikis_tarihi
FROM Rezervasyon_Benchmark
WHERE giris_tarihi BETWEEN '2026-07-01' AND '2026-07-15'
  AND durum = 'onayli';

-- Test 3 (İndekssiz): Misafir E-Postası ile Arama
EXPLAIN ANALYZE
SELECT id, ad, soyad, e_posta, telefon
FROM Misafir_Benchmark
WHERE e_posta = 'misafir42500@ornekmail.com';


--  İNDEKSLERİ TANIMLA (Projedeki Gerçek İndekslerle Aynı Yapı)

CREATE INDEX idx_bench_rez_oda_durum_tarih
    ON Rezervasyon_Benchmark (oda_id, durum, giris_tarihi, cikis_tarihi);

CREATE INDEX idx_bench_rez_giris_cikis
    ON Rezervasyon_Benchmark (giris_tarihi, cikis_tarihi, durum);

CREATE UNIQUE INDEX idx_bench_misafir_eposta
    ON Misafir_Benchmark (e_posta);

ANALYZE TABLE Rezervasyon_Benchmark, Misafir_Benchmark;


--  İNDEKSLİ ÖLÇÜMLER (INDEX RANGE / UNIQUE LOOKUP)


-- Test 1 (İndeksli): Oda + Durum + Tarih Çakışma Kontrolü
EXPLAIN ANALYZE
SELECT id, oda_id, giris_tarihi, cikis_tarihi, durum
FROM Rezervasyon_Benchmark
WHERE oda_id = 42
  AND durum IN ('beklemede', 'onayli')
  AND giris_tarihi < '2026-07-20'
  AND cikis_tarihi > '2026-07-15';

-- Test 2 (İndeksli): Tarih Aralığına Göre Onaylı Rezervasyonlar
EXPLAIN ANALYZE
SELECT id, misafir_id, oda_id, giris_tarihi, cikis_tarihi
FROM Rezervasyon_Benchmark
WHERE giris_tarihi BETWEEN '2026-07-01' AND '2026-07-15'
  AND durum = 'onayli';

-- Test 3 (İndeksli): Misafir E-Postası ile Arama
EXPLAIN ANALYZE
SELECT id, ad, soyad, e_posta, telefon
FROM Misafir_Benchmark
WHERE e_posta = 'misafir42500@ornekmail.com';


--  TEMİZLİK (Ölçüm ekran görüntülerini aldıktan sonra çalıştırın)

-- DROP TABLE IF EXISTS Rezervasyon_Benchmark;
-- DROP TABLE IF EXISTS Misafir_Benchmark;