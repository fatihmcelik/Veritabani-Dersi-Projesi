package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LoginRequest {
    private String kullaniciAdi;
    private String sifre;
}