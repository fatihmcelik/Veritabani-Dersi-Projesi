package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Rezervasyon;
import com.otel.rezervasyon.entity.enums.RezervasyonDurum;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RezervasyonRepository extends JpaRepository<Rezervasyon, Integer> {
    List<Rezervasyon> findByMisafirIdOrderByOlusturmaTarihiDesc(Integer misafirId);
    List<Rezervasyon> findByDurum(RezervasyonDurum durum);
    List<Rezervasyon> findByOdaId(Integer odaId);
}