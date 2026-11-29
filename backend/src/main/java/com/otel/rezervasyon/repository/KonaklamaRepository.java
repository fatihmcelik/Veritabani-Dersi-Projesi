package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Konaklama;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface KonaklamaRepository extends JpaRepository<Konaklama, Integer> {
    Optional<Konaklama> findByRezervasyonId(Integer rezervasyonId);
    List<Konaklama> findByGercekCikisZamaniIsNull();
}