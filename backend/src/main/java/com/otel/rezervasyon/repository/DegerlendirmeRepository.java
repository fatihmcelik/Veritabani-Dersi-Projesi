package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Degerlendirme;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DegerlendirmeRepository extends JpaRepository<Degerlendirme, Integer> {
    Optional<Degerlendirme> findByKonaklamaId(Integer konaklamaId);
    List<Degerlendirme> findByKonaklamaRezervasyonMisafirId(Integer misafirId);
}