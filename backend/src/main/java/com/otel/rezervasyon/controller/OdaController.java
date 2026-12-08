package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.OdaRequest;
import com.otel.rezervasyon.entity.enums.OdaDurum;
import com.otel.rezervasyon.service.OdaService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/odalar")
@RequiredArgsConstructor
public class OdaController {

    private final OdaService odaService;

    @GetMapping
    public ResponseEntity<Object> tumOdalar() {
        return ResponseEntity.ok(odaService.tumOdalariGetir());
    }

    @GetMapping("/musait")
    public ResponseEntity<Object> musaitOdalar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate giris,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate cikis,
            @RequestParam(required = false) Integer odaTipiId
    ) {
        return ResponseEntity.ok(odaService.musaitOdalariListele(giris, cikis, odaTipiId));
    }

    @PostMapping
    public ResponseEntity<Object> odaEkle(@RequestBody OdaRequest req) {
        return ResponseEntity.ok(odaService.odaEkle(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> odaGuncelle(@PathVariable Integer id, @RequestBody OdaRequest req) {
        return ResponseEntity.ok(odaService.odaGuncelle(id, req));
    }

    @PatchMapping("/{id}/durum")
    public ResponseEntity<Object> odaDurumGuncelle(@PathVariable Integer id, @RequestParam OdaDurum durum) {
        return ResponseEntity.ok(odaService.odaDurumuGuncelle(id, durum));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> odaSil(@PathVariable Integer id) {
        odaService.odaSil(id);
        return ResponseEntity.ok(Map.of("mesaj", "Oda silindi."));
    }
}