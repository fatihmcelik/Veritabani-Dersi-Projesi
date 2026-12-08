package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EkHizmetEkleRequest {
    private Integer ekHizmetId;
    private Integer adet = 1;
}