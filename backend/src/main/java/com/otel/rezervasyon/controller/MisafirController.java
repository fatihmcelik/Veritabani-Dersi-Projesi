package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.MisafirRequest;
import com.otel.rezervasyon.entity.Misafir;
import com.otel.rezervasyon.service.MailService;
import com.otel.rezervasyon.service.MisafirService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/misafirler")
@RequiredArgsConstructor
public class MisafirController {

    private final MisafirService misafirService;
    private final MailService mailService;

    @GetMapping
    public ResponseEntity<Object> listele(@RequestParam(required = false) String arama) {
        return ResponseEntity.ok(misafirService.misafirleriListele(arama));
    }

    @GetMapping("/profilim")
    public ResponseEntity<Object> profilim(Authentication authentication) {
        return ResponseEntity.ok(misafirService.profilim(authentication.getName()));
    }

    @PutMapping("/profilim")
    public ResponseEntity<Object> profilimGuncelle(
            @RequestBody MisafirRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(misafirService.profilimGuncelle(authentication.getName(), request));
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

    @PostMapping("/{id}/mail")
    public ResponseEntity<Object> mailGonder(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        Misafir misafir = misafirService.misafirGetir(id);
        if (misafir.getEPosta() == null || misafir.getEPosta().isBlank()) {
            throw new IllegalArgumentException("Misafirin kayıtlı e-posta adresi bulunmuyor.");
        }
        String konu = body.getOrDefault("konu", "FMÇ Suites Bilgilendirme");
        String mesaj = body.getOrDefault("mesaj", "");
        if (mesaj.isBlank()) {
            throw new IllegalArgumentException("E-posta içeriği boş olamaz.");
        }
        mailService.mailGonder(misafir.getEPosta(), konu, mesaj);
        return ResponseEntity.ok(Map.of("mesaj", "E-posta gönderildi."));
    }
}