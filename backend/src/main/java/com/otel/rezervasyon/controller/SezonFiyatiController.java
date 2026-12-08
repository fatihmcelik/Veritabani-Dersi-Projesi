package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.SezonFiyatiRequest;
import com.otel.rezervasyon.service.SezonFiyatiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/sezon-fiyatlari")
@RequiredArgsConstructor
public class SezonFiyatiController {

    private final SezonFiyatiService sezonFiyatiService;

    @GetMapping
    public ResponseEntity<Object> listele() {
        return ResponseEntity.ok(sezonFiyatiService.listele());
    }

    @PostMapping
    public ResponseEntity<Object> ekle(@RequestBody SezonFiyatiRequest req) {
        return ResponseEntity.ok(sezonFiyatiService.ekle(req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> sil(@PathVariable Integer id) {
        sezonFiyatiService.sil(id);
        return ResponseEntity.ok(Map.of("mesaj", "Sezon fiyati silindi."));
    }
}