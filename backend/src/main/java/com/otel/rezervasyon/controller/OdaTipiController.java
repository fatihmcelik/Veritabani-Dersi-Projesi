package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.OdaTipiRequest;
import com.otel.rezervasyon.service.OdaTipiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/oda-tipleri")
@RequiredArgsConstructor
public class OdaTipiController {

    private final OdaTipiService odaTipiService;

    @GetMapping
    public ResponseEntity<Object> listele() {
        return ResponseEntity.ok(odaTipiService.listele());
    }

    @PostMapping
    public ResponseEntity<Object> ekle(@RequestBody OdaTipiRequest req) {
        return ResponseEntity.ok(odaTipiService.ekle(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> guncelle(@PathVariable Integer id, @RequestBody OdaTipiRequest req) {
        return ResponseEntity.ok(odaTipiService.guncelle(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> sil(@PathVariable Integer id) {
        odaTipiService.sil(id);
        return ResponseEntity.ok(Map.of("mesaj", "Oda tipi silindi."));
    }
}