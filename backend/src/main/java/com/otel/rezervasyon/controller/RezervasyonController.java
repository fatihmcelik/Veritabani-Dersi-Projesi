package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.RezervasyonRequest;
import com.otel.rezervasyon.entity.enums.RezervasyonDurum;
import com.otel.rezervasyon.service.RezervasyonService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rezervasyonlar")
@RequiredArgsConstructor
public class RezervasyonController {

    private final RezervasyonService rezervasyonService;

    @GetMapping
    public ResponseEntity<Object> listele(Authentication authentication) {
        return ResponseEntity.ok(rezervasyonService.rezervasyonlariListele(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<Object> olustur(@RequestBody RezervasyonRequest request, Authentication authentication) {
        return ResponseEntity.ok(rezervasyonService.rezervasyonOlustur(request, authentication.getName()));
    }

    @PatchMapping("/{id}/durum")
    public ResponseEntity<Object> durumGuncelle(
            @PathVariable Integer id,
            @RequestParam RezervasyonDurum durum,
            Authentication authentication
    ) {
        return ResponseEntity.ok(rezervasyonService.durumGuncelle(id, durum, authentication.getName()));
    }
}