package com.otel.rezervasyon.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TemizlikAtaRequest {
    private Integer odaId;
    private Integer personelId;
}