package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Konaklama;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface KonaklamaRepository extends JpaRepository<Konaklama, Integer> {

    Optional<Konaklama> findByRezervasyonId(Integer rezervasyonId);

    List<Konaklama> findByGercekCikisZamaniIsNull();

    List<Konaklama> findByRezervasyonMisafirIdOrderByGercekGirisZamaniDesc(Integer misafirId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT k FROM Konaklama k WHERE k.id = :id")
    Optional<Konaklama> findByIdForUpdate(@Param("id") Integer id);
}