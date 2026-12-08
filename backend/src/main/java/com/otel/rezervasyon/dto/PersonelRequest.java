package com.otel.rezervasyon.dto;

import com.otel.rezervasyon.entity.enums.Gorev;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class PersonelRequest {
    private String kullaniciAdi;
    private String sifre;
    private String ad;
    private String soyad;
    private Gorev gorev;
    private LocalDate iseGirisTarihi;
}