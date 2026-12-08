package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class OdaTipiRequest {
    private String tipAdi;
    private Integer kapasite;
    private String aciklama;
    private BigDecimal temelFiyat;
}