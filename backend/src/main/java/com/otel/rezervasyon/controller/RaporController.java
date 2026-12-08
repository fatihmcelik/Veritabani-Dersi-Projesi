package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.service.RaporService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RaporController {

    private final RaporService raporService;

    @GetMapping("/resepsiyon/bugunku-giris-cikislar")
    public ResponseEntity<Object> bugunkuGirisCikislar() {
        return ResponseEntity.ok(raporService.bugunkuGirisCikislariGetir());
    }

    @GetMapping("/resepsiyon/oda-durum-temizlik")
    public ResponseEntity<Object> odaDurumTemizlik() {
        return ResponseEntity.ok(raporService.odaDurumVeSonTemizlikGetir());
    }

    @GetMapping("/raporlar/aylik")
    public ResponseEntity<Object> aylikRapor(@RequestParam Integer yil, @RequestParam Integer ay) {
        return ResponseEntity.ok(raporService.aylikDolulukVeGelirRaporu(yil, ay));
    }

    @GetMapping("/loglar")
    public ResponseEntity<Object> loglar(@RequestParam(required = false) String tabloAdi) {
        return ResponseEntity.ok(raporService.islemLoglariniGetir(tabloAdi));
    }
}