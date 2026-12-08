package com.otel.rezervasyon.dto;

import com.otel.rezervasyon.entity.enums.OdaDurum;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OdaRequest {
    private Integer odaNumarasi;
    private Integer kat;
    private Integer odaTipiId;
    private OdaDurum durum;
}