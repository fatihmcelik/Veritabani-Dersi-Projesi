package com.otel.rezervasyon.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "Degerlendirme")
@Getter
@Setter
public class Degerlendirme {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "konaklama_id", nullable = false, unique = true)
    private Konaklama konaklama;

    @Column(nullable = false)
    private Integer puan;

    @Column(length = 500)
    private String yorum;

    @Column(name = "olusturma_zamani")
    private LocalDateTime olusturmaZamani = LocalDateTime.now();
}