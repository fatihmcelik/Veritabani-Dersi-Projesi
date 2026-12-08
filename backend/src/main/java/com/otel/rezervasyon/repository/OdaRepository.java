package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Oda;
import com.otel.rezervasyon.entity.enums.OdaDurum;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OdaRepository extends JpaRepository<Oda, Integer> {

    Optional<Oda> findByOdaNumarasi(Integer odaNumarasi);

    List<Oda> findByDurum(OdaDurum durum);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Oda o WHERE o.id = :id")
    Optional<Oda> findByIdForUpdate(@Param("id") Integer id);
}