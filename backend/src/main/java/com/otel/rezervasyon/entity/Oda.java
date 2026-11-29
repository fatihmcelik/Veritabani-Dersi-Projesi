package com.otel.rezervasyon.entity;

import com.otel.rezervasyon.entity.enums.OdaDurum;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "Oda")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Oda {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "oda_numarasi", nullable = false, unique = true)
    private Integer odaNumarasi;

    @Column(name = "kat", nullable = false)
    private Integer kat;

    @ManyToOne
    @JoinColumn(name = "oda_tipi_id", nullable = false)
    private OdaTipi odaTipi;

    @Enumerated(EnumType.STRING)
    @Column(name = "durum")
    private OdaDurum durum = OdaDurum.bos;
}