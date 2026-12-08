package com.otel.rezervasyon.dto;

import com.otel.rezervasyon.entity.enums.OdemeTuru;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CheckOutRequest {
    private BigDecimal odemeTutari;
    private OdemeTuru odemeTuru;
    private KartBilgisiRequest kartBilgisi; 
    private Boolean hataSimulasyonu = false;
}