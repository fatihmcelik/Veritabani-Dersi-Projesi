package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.OdaTipi;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OdaTipiRepository extends JpaRepository<OdaTipi, Integer> {
    Optional<OdaTipi> findByTipAdiIgnoreCase(String tipAdi);
}