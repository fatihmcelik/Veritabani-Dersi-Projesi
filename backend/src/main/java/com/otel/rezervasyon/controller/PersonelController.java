package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.PersonelRequest;
import com.otel.rezervasyon.service.PersonelService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/personeller")
@RequiredArgsConstructor
public class PersonelController {

    private final PersonelService personelService;

    @GetMapping
    public ResponseEntity<Object> listele() {
        return ResponseEntity.ok(personelService.listele());
    }

    @GetMapping("/kat-gorevlileri")
    public ResponseEntity<Object> katGorevlileri() {
        return ResponseEntity.ok(personelService.katGorevlileriniGetir());
    }

    @PostMapping
    public ResponseEntity<Object> ekle(@RequestBody PersonelRequest req) {
        return ResponseEntity.ok(personelService.ekle(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> guncelle(@PathVariable Integer id, @RequestBody PersonelRequest req) {
        return ResponseEntity.ok(personelService.guncelle(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> sil(@PathVariable Integer id) {
        personelService.sil(id);
        return ResponseEntity.ok(Map.of("mesaj", "Personel silindi."));
    }
}