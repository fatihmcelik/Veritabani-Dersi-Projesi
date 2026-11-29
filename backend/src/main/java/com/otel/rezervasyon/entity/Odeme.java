package com.otel.rezervasyon.entity;

import com.otel.rezervasyon.entity.enums.OdemeTuru;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "Odeme")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Odeme {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "konaklama_id", nullable = false)
    private Konaklama konaklama;

    @Column(name = "tutar", nullable = false, precision = 10, scale = 2)
    private BigDecimal tutar;

    @Enumerated(EnumType.STRING)
    @Column(name = "odeme_turu", nullable = false)
    private OdemeTuru odemeTuru;

    @Column(name = "tarih")
    private LocalDateTime tarih = LocalDateTime.now();
}