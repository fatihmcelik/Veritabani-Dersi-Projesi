package com.otel.rezervasyon.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class OtelProcedureViewRepository {

    private final JdbcTemplate jdbcTemplate;

    public List<Map<String, Object>> musaitOdalariListele(LocalDate girisTarihi, LocalDate cikisTarihi, Integer odaTipiId) {
        return jdbcTemplate.queryForList(
                "CALL sp_musait_odalari_listele(?, ?, ?)",
                girisTarihi, cikisTarihi, odaTipiId
        );
    }

    public Map<String, Object> konaklamaTutariHesapla(Integer konaklamaId) {
        return jdbcTemplate.queryForMap(
                "CALL sp_konaklama_tutari_hesapla(?)",
                konaklamaId
        );
    }

    public Map<String, Object> aylikDolulukVeGelirRaporu(Integer yil, Integer ay) {
        return jdbcTemplate.queryForMap(
                "CALL sp_aylik_doluluk_ve_gelir_raporu(?, ?)",
                yil, ay
        );
    }

    public List<Map<String, Object>> bugunkuGirisCikislariGetir() {
        return jdbcTemplate.queryForList("SELECT * FROM vw_bugunku_giris_cikislar");
    }

    public List<Map<String, Object>> odaDurumVeSonTemizlikGetir() {
        return jdbcTemplate.queryForList("SELECT * FROM vw_oda_durum_ve_son_temizlik");
    }
}