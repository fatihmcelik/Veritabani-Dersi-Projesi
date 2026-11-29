package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.TemizlikKaydi;
import com.otel.rezervasyon.entity.enums.TemizlikDurum;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TemizlikKaydiRepository extends JpaRepository<TemizlikKaydi, Integer> {
    List<TemizlikKaydi> findByDurum(TemizlikDurum durum);
    List<TemizlikKaydi> findByOdaIdOrderByTarihDesc(Integer odaId);
}