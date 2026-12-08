package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class KartBilgisiRequest {
    private String kartSahibi;
    private String kartNumarasi;
    private String sonKullanmaAy;
    private String sonKullanmaYil;
    private String cvc;
}