package com.otel.rezervasyon.repository;

import com.otel.rezervasyon.entity.EkHizmet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EkHizmetRepository extends JpaRepository<EkHizmet, Integer> {
}