package com.otel.rezervasyon.controller;

import com.otel.rezervasyon.dto.AuthResponse;
import com.otel.rezervasyon.dto.LoginRequest;
import com.otel.rezervasyon.dto.RegisterRequest;
import com.otel.rezervasyon.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @GetMapping("/me")
    public ResponseEntity<Object> me(Authentication authentication) {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("kullaniciAdi", authentication.getName());
        info.put("yetkiler", authentication.getAuthorities());
        return ResponseEntity.ok(info);
    }
}