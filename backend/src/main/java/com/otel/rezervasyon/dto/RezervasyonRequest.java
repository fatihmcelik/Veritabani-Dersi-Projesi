package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class RezervasyonRequest {
    private Integer misafirId; 
    private Integer odaId;
    private LocalDate girisTarihi;
    private LocalDate cikisTarihi;
    private Integer kisiSayisi;
}