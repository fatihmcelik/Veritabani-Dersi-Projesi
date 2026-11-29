package com.otel.rezervasyon.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "OdaTipi")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OdaTipi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "tip_adi", nullable = false, length = 50)
    private String tipAdi;

    @Column(name = "kapasite", nullable = false)
    private Integer kapasite;

    @Column(name = "aciklama", columnDefinition = "TEXT")
    private String aciklama;

    @Column(name = "temel_fiyat", nullable = false, precision = 10, scale = 2)
    private BigDecimal temelFiyat;
}