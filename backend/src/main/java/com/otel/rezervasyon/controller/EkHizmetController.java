package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.EkHizmetRequest;
import com.otel.rezervasyon.service.EkHizmetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ek-hizmetler")
@RequiredArgsConstructor
public class EkHizmetController {

    private final EkHizmetService ekHizmetService;

    @GetMapping
    public ResponseEntity<Object> listele() {
        return ResponseEntity.ok(ekHizmetService.listele());
    }

    @PostMapping
    public ResponseEntity<Object> ekle(@RequestBody EkHizmetRequest req) {
        return ResponseEntity.ok(ekHizmetService.ekle(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> guncelle(@PathVariable Integer id, @RequestBody EkHizmetRequest req) {
        return ResponseEntity.ok(ekHizmetService.guncelle(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> sil(@PathVariable Integer id) {
        ekHizmetService.sil(id);
        return ResponseEntity.ok(Map.of("mesaj", "Ek hizmet silindi."));
    }
}