package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class EkHizmetRequest {
    private String hizmetAdi;
    private BigDecimal birimFiyat;
}