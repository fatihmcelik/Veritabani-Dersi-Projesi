package com.otel.rezervasyon.service;

import com.otel.rezervasyon.config.JwtService;
import com.otel.rezervasyon.dto.AuthResponse;
import com.otel.rezervasyon.dto.LoginRequest;
import com.otel.rezervasyon.dto.RegisterRequest;
import com.otel.rezervasyon.entity.Kullanici;
import com.otel.rezervasyon.entity.Misafir;
import com.otel.rezervasyon.entity.Personel;
import com.otel.rezervasyon.entity.enums.Rol;
import com.otel.rezervasyon.repository.KullaniciRepository;
import com.otel.rezervasyon.repository.MisafirRepository;
import com.otel.rezervasyon.repository.PersonelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final KullaniciRepository kullaniciRepository;
    private final MisafirRepository misafirRepository;
    private final PersonelRepository personelRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse login(LoginRequest request) {
        if (request.getKullaniciAdi() == null || request.getSifre() == null) {
            throw new IllegalArgumentException("Kullanici adi ve sifre zorunludur.");
        }

        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(request.getKullaniciAdi().trim())
                .orElseThrow(() -> new IllegalArgumentException("Kullanici adi veya sifre hatali."));

        boolean sifreDogru;
        String kayitliSifre = kullanici.getSifre();
        if (kayitliSifre.startsWith("$2a$") || kayitliSifre.startsWith("$2b$") || kayitliSifre.startsWith("$2y$")) {
            sifreDogru = passwordEncoder.matches(request.getSifre(), kayitliSifre);
        } else {
            sifreDogru = kayitliSifre.equals(request.getSifre());
            if (sifreDogru) {
                kullanici.setSifre(passwordEncoder.encode(request.getSifre()));
                kullaniciRepository.save(kullanici);
            }
        }

        if (!sifreDogru) {
            throw new IllegalArgumentException("Kullanici adi veya sifre hatali.");
        }

        Integer iliskiliId = null;
        String adSoyad = kullanici.getKullaniciAdi();

        if (kullanici.getRol() == Rol.misafir) {
            Misafir m = misafirRepository.findByKullaniciId(kullanici.getId()).orElse(null);
            if (m != null) {
                iliskiliId = m.getId();
                adSoyad = m.getAd() + " " + m.getSoyad();
            }
        } else {
            Personel p = personelRepository.findByKullaniciId(kullanici.getId()).orElse(null);
            if (p != null) {
                iliskiliId = p.getId();
                adSoyad = p.getAd() + " " + p.getSoyad();
            }
        }

        String token = jwtService.generateToken(kullanici.getKullaniciAdi(), kullanici.getRol().name());
        return new AuthResponse(
                token,
                kullanici.getId(),
                kullanici.getKullaniciAdi(),
                kullanici.getRol().name(),
                iliskiliId,
                adSoyad
        );
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getKullaniciAdi() == null || request.getKullaniciAdi().isBlank()
                || request.getSifre() == null || request.getSifre().isBlank()) {
            throw new IllegalArgumentException("Kullanici adi ve sifre bos birakilamaz.");
        }
        if (request.getAd() == null || request.getSoyad() == null || request.getTcPasaport() == null) {
            throw new IllegalArgumentException("Ad, soyad ve TC/Pasaport zorunludur.");
        }
        if (kullaniciRepository.existsByKullaniciAdi(request.getKullaniciAdi().trim())) {
            throw new IllegalStateException("Bu kullanici adi zaten kayitli.");
        }
        if (misafirRepository.findByTcPasaport(request.getTcPasaport().trim()).isPresent()) {
            throw new IllegalStateException("Bu TC/Pasaport numarasi ile kayitli bir misafir var.");
        }
        if (request.getEposta() != null && !request.getEposta().isBlank()
                && misafirRepository.findByEposta(request.getEposta().trim()).isPresent()) {
            throw new IllegalStateException("Bu e-posta adresi zaten kullaniliyor.");
        }

        Kullanici kullanici = new Kullanici();
        kullanici.setKullaniciAdi(request.getKullaniciAdi().trim());
        kullanici.setSifre(passwordEncoder.encode(request.getSifre()));
        kullanici.setRol(Rol.misafir);
        Kullanici kayitliKullanici = kullaniciRepository.save(kullanici);

        Misafir misafir = new Misafir();
        misafir.setKullanici(kayitliKullanici);
        misafir.setAd(request.getAd().trim());
        misafir.setSoyad(request.getSoyad().trim());
        misafir.setTcPasaport(request.getTcPasaport().trim());
        misafir.setTelefon(request.getTelefon());
        misafir.setEPosta(request.getEposta());
        misafir.setDogumTarihi(request.getDogumTarihi());
        Misafir kayitliMisafir = misafirRepository.save(misafir);

        String token = jwtService.generateToken(kayitliKullanici.getKullaniciAdi(), kayitliKullanici.getRol().name());
        return new AuthResponse(
                token,
                kayitliKullanici.getId(),
                kayitliKullanici.getKullaniciAdi(),
                kayitliKullanici.getRol().name(),
                kayitliMisafir.getId(),
                kayitliMisafir.getAd() + " " + kayitliMisafir.getSoyad()
        );
    }
}