package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class SezonFiyatiRequest {
    private Integer odaTipiId;
    private LocalDate baslangicTarihi;
    private LocalDate bitisTarihi;
    private BigDecimal gecelikFiyat;
}