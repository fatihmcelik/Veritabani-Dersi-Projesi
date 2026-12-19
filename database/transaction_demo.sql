
-- FMÇ SUITES — CHECK-OUT TRANSACTION & ROLLBACK GÖSTERİM BETİĞİ
-- Veritabanı: OtelRezervasyonDB
-- Amaç: Check-out sürecinde (Konaklama kapatma + Ödeme kaydı + Oda
--       durumu güncelleme) hata oluştuğunda tüm adımların ROLLBACK ile
--       geri alındığını kanıtlamak.


USE OtelRezervasyonDB;


--  Test edilecek aktif bir konaklama seç (çıkışı yapılmamış)

SET @konaklama_id = (
    SELECT id
    FROM Konaklama
    WHERE gercek_cikis_zamani IS NULL
    ORDER BY id DESC
    LIMIT 1
);

SET @rezervasyon_id = (
    SELECT rezervasyon_id
    FROM Konaklama
    WHERE id = @konaklama_id
);

SET @oda_id = (
    SELECT oda_id
    FROM Rezervasyon
    WHERE id = @rezervasyon_id
);

-- Aktif konaklama yoksa bilgi ver (UI'dan bir rezervasyona Check-in yapıp tekrar çalıştırabilirsiniz)
SELECT
    @konaklama_id   AS secili_konaklama_id,
    @rezervasyon_id AS secili_rezervasyon_id,
    @oda_id         AS secili_oda_id;


-- ADIM 2: İŞLEM ÖNCESİ DURUMU GÖRÜNTÜLE 

SELECT '=== ISLEM ONCESI ===' AS asama;

SELECT id, rezervasyon_id, gercek_giris_zamani, gercek_cikis_zamani
FROM Konaklama
WHERE id = @konaklama_id;

SELECT id, oda_numarasi, durum
FROM Oda
WHERE id = @oda_id;

SELECT COUNT(*) AS islem_oncesi_odeme_sayisi
FROM Odeme
WHERE konaklama_id = @konaklama_id;

SELECT COUNT(*) AS islem_oncesi_log_sayisi
FROM IslemLog;


--  BAŞARISIZ CHECK-OUT 

START TRANSACTION;

--  Konaklama çıkış saatini yaz (Trigger oda durumunu 'temizlikte' yapar)
UPDATE Konaklama
SET gercek_cikis_zamani = NOW()
WHERE id = @konaklama_id;

--  Ödeme kaydını ekle (Trigger IslemLog tablosuna ödeme kaydı yazar)
INSERT INTO Odeme (konaklama_id, tutar, odeme_turu)
VALUES (@konaklama_id, 4500.00, 'kart');

--  Rezervasyonu tamamlandı olarak işaretle
UPDATE Rezervasyon
SET durum = 'tamamlandi'
WHERE id = @rezervasyon_id;

--  Transaction henüz COMMIT edilmeden içerideki geçici değişiklikleri gör
SELECT '=== TRANSACTION ICI (COMMIT ONCESI GECICI DURUM) ===' AS asama;

SELECT id, gercek_cikis_zamani FROM Konaklama WHERE id = @konaklama_id;
SELECT id, oda_numarasi, durum FROM Oda WHERE id = @oda_id;
SELECT COUNT(*) AS gecici_odeme_sayisi FROM Odeme WHERE konaklama_id = @konaklama_id;

--  Ödeme ağ geçidinde (POS / iyzico) hata oluştuğunu varsay -> TÜM ADIMLARI GERİ AL
ROLLBACK;


--  ROLLBACK SONRASI DOĞRULAMA
-- Beklenen sonuç:
--   * Konaklama.gercek_cikis_zamani tekrar NULL olmalı
--   * Oda.durum tekrar 'dolu'  olmalı
--   * Odeme sayısı ve IslemLog sayısı başlangıçtaki değerle birebir aynı olmalı

SELECT '=== ROLLBACK SONRASI (TUM DEGISIKLIKLER GERI ALINDI) ===' AS asama;

SELECT id, rezervasyon_id, gercek_giris_zamani, gercek_cikis_zamani
FROM Konaklama
WHERE id = @konaklama_id;

SELECT id, oda_numarasi, durum
FROM Oda
WHERE id = @oda_id;

SELECT COUNT(*) AS rollback_sonrasi_odeme_sayisi
FROM Odeme
WHERE konaklama_id = @konaklama_id;

SELECT COUNT(*) AS rollback_sonrasi_log_sayisi
FROM IslemLog;


-- BONUS: HATA YAKALAYICILI OTOMATİK ROLLBACK PROSEDÜRÜ


DROP PROCEDURE IF EXISTS sp_guvenli_checkout_demo;

DELIMITER //
CREATE PROCEDURE sp_guvenli_checkout_demo(
    IN p_konaklama_id INT,
    IN p_tutar DECIMAL(10,2),
    IN p_odeme_turu ENUM('nakit', 'kart'),
    IN p_hata_simulasyonu BOOLEAN
)
BEGIN
    DECLARE v_rezervasyon_id INT;
    DECLARE v_oda_id INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT k.rezervasyon_id, r.oda_id
    INTO v_rezervasyon_id, v_oda_id
    FROM Konaklama k
    JOIN Rezervasyon r ON r.id = k.rezervasyon_id
    WHERE k.id = p_konaklama_id
      AND k.gercek_cikis_zamani IS NULL
    FOR UPDATE;

    IF v_rezervasyon_id IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Aktif konaklama bulunamadi veya check-out zaten tamamlanmis.';
    END IF;

    UPDATE Konaklama
    SET gercek_cikis_zamani = NOW()
    WHERE id = p_konaklama_id;

    INSERT INTO Odeme (konaklama_id, tutar, odeme_turu)
    VALUES (p_konaklama_id, p_tutar, p_odeme_turu);

    IF p_hata_simulasyonu = TRUE THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Odeme ag gecidi hatasi simule edildi: Tum check-out adimlari ROLLBACK edildi.';
    END IF;

    UPDATE Rezervasyon
    SET durum = 'tamamlandi'
    WHERE id = v_rezervasyon_id;

    UPDATE Oda
    SET durum = 'temizlikte'
    WHERE id = v_oda_id;

    COMMIT;
END //
DELIMITER ;