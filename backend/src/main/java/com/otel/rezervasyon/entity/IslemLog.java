package com.otel.rezervasyon.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "IslemLog")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IslemLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "tablo_adi", nullable = false, length = 50)
    private String tabloAdi;

    @Column(name = "islem_tipi", nullable = false, length = 50)
    private String islemTipi;

    @Column(name = "islem_zamani", insertable = false, updatable = false)
    private LocalDateTime islemZamani;

    @Column(name = "eski_veri", columnDefinition = "TEXT")
    private String eskiVeri;

    @Column(name = "yeni_veri", columnDefinition = "TEXT")
    private String yeniVeri;
}