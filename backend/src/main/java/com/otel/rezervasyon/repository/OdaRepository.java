package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Oda;
import com.otel.rezervasyon.entity.enums.OdaDurum;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OdaRepository extends JpaRepository<Oda, Integer> {
    Optional<Oda> findByOdaNumarasi(Integer odaNumarasi);
    List<Oda> findByDurum(OdaDurum durum);
    List<Oda> findByOdaTipiId(Integer odaTipiId);
}