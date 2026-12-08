package com.otel.rezervasyon.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private Integer kullaniciId;
    private String kullaniciAdi;
    private String rol;
    private Integer iliskiliId;
    private String adSoyad;
}