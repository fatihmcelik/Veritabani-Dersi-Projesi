package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.MisafirRequest;
import com.otel.rezervasyon.service.MisafirService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/misafirler")
@RequiredArgsConstructor
public class MisafirController {

    private final MisafirService misafirService;

    @GetMapping
    public ResponseEntity<Object> listele(@RequestParam(required = false) String arama) {
        return ResponseEntity.ok(misafirService.misafirleriListele(arama));
    }

    @GetMapping("/profilim")
    public ResponseEntity<Object> profilim(Authentication authentication) {
        return ResponseEntity.ok(misafirService.profilim(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> getir(@PathVariable Integer id) {
        return ResponseEntity.ok(misafirService.misafirGetir(id));
    }

    @PostMapping
    public ResponseEntity<Object> ekle(@RequestBody MisafirRequest request) {
        return ResponseEntity.ok(misafirService.misafirEkle(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> guncelle(@PathVariable Integer id, @RequestBody MisafirRequest request) {
        return ResponseEntity.ok(misafirService.misafirGuncelle(id, request));
    }
}