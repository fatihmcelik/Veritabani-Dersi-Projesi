package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.CheckInRequest;
import com.otel.rezervasyon.dto.CheckOutRequest;
import com.otel.rezervasyon.dto.EkHizmetEkleRequest;
import com.otel.rezervasyon.service.KonaklamaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/konaklamalar")
@RequiredArgsConstructor
public class KonaklamaController {

    private final KonaklamaService konaklamaService;

    @GetMapping("/aktif")
    public ResponseEntity<Object> aktifKonaklamalar() {
        return ResponseEntity.ok(konaklamaService.aktifKonaklamalariGetir());
    }

    @PostMapping("/check-in")
    public ResponseEntity<Object> checkIn(@RequestBody CheckInRequest request, Authentication authentication) {
        return ResponseEntity.ok(konaklamaService.checkInYap(request, authentication.getName()));
    }

    @PostMapping("/{id}/ek-hizmet")
    public ResponseEntity<Object> ekHizmetEkle(@PathVariable Integer id, @RequestBody EkHizmetEkleRequest request) {
        return ResponseEntity.ok(konaklamaService.ekHizmetEkle(id, request));
    }

    @GetMapping("/{id}/tutar")
    public ResponseEntity<Object> tutarHesapla(@PathVariable Integer id) {
        return ResponseEntity.ok(konaklamaService.tutarHesapla(id));
    }

    @PostMapping("/{id}/check-out")
    public ResponseEntity<Object> checkOut(@PathVariable Integer id, @RequestBody CheckOutRequest request) {
        return ResponseEntity.ok(konaklamaService.checkOutVeOdemeYap(id, request));
    }
}