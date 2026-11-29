package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.Misafir;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MisafirRepository extends JpaRepository<Misafir, Integer> {
    Optional<Misafir> findByTcPasaport(String tcPasaport);
    Optional<Misafir> findByKullaniciId(Integer kullaniciId);
    List<Misafir> findByAdContainingIgnoreCaseOrSoyadContainingIgnoreCase(String ad, String soyad);

    @Query("SELECT m FROM Misafir m WHERE m.ePosta = :eposta")
    Optional<Misafir> findByEposta(@Param("eposta") String eposta);
}