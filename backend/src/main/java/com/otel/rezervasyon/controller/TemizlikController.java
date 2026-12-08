package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.TemizlikAtaRequest;
import com.otel.rezervasyon.service.TemizlikService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/temizlik")
@RequiredArgsConstructor
public class TemizlikController {

    private final TemizlikService temizlikService;

    @GetMapping("/bekleyenler")
    public ResponseEntity<Object> bekleyenler() {
        return ResponseEntity.ok(temizlikService.bekleyenTemizlikleriGetir());
    }

    @PostMapping
    public ResponseEntity<Object> gorevAta(@RequestBody TemizlikAtaRequest request) {
        return ResponseEntity.ok(temizlikService.gorevAta(request));
    }

    @PatchMapping("/{id}/tamamla")
    public ResponseEntity<Object> tamamla(@PathVariable Integer id) {
        return ResponseEntity.ok(temizlikService.temizlikTamamla(id));
    }
}