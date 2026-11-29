package com.otel.rezervasyon.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "Misafir")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Misafir {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "kullanici_id", unique = true)
    private Kullanici kullanici;

    @Column(name = "ad", nullable = false, length = 50)
    private String ad;

    @Column(name = "soyad", nullable = false, length = 50)
    private String soyad;

    @Column(name = "tc_pasaport", nullable = false, unique = true, length = 20)
    private String tcPasaport;

    @Column(name = "telefon", length = 15)
    private String telefon;

    @Column(name = "e_posta", unique = true, length = 100)
    private String ePosta;

    @Column(name = "dogum_tarihi")
    private LocalDate dogumTarihi;
}