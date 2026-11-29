package com.otel.rezervasyon.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "Konaklama")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Konaklama {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "rezervasyon_id", nullable = false, unique = true)
    private Rezervasyon rezervasyon;

    @Column(name = "gercek_giris_zamani")
    private LocalDateTime gercekGirisZamani;

    @Column(name = "gercek_cikis_zamani")
    private LocalDateTime gercekCikisZamani;

    @ManyToOne
    @JoinColumn(name = "islem_yapan_personel_id", nullable = false)
    private Personel islemYapanPersonel;
}