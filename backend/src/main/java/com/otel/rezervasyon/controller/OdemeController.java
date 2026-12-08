package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.service.OdemeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/odemeler")
@RequiredArgsConstructor
public class OdemeController {

    private final OdemeService odemeService;

    @GetMapping
    public ResponseEntity<Object> tumOdemeler() {
        return ResponseEntity.ok(odemeService.tumOdemeler());
    }

    @GetMapping("/konaklama/{konaklamaId}")
    public ResponseEntity<Object> konaklamaOdemeleri(@PathVariable Integer konaklamaId) {
        return ResponseEntity.ok(odemeService.konaklamaOdemeleri(konaklamaId));
    }

    @GetMapping("/konaklama/{konaklamaId}/hizmetler")
    public ResponseEntity<Object> konaklamaHizmetleri(@PathVariable Integer konaklamaId) {
        return ResponseEntity.ok(odemeService.konaklamaHizmetleri(konaklamaId));
    }
}