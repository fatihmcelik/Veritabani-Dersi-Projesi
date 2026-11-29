package com.otel.rezervasyon.entity;

import com.otel.rezervasyon.entity.enums.Gorev;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "Personel")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Personel {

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

    @Enumerated(EnumType.STRING)
    @Column(name = "gorev", nullable = false)
    private Gorev gorev;

    @Column(name = "ise_giris_tarihi", nullable = false)
    private LocalDate iseGirisTarihi;
}