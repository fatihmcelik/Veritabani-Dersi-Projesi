package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class RegisterRequest {
    private String kullaniciAdi;
    private String sifre;
    private String ad;
    private String soyad;
    private String tcPasaport;
    private String telefon;
    private String eposta;
    private LocalDate dogumTarihi;
}